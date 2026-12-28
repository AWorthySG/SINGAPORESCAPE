"""Private Apple Silicon workshop. Generation uses Tencent's 2.1 checkpoints on Metal."""
from __future__ import annotations

import fcntl
import json
import os
from pathlib import Path
import subprocess
import sys
import time

KIT = Path(__file__).resolve().parent
ROOT = Path.home() / "A-Worthy-Queens-2.1"
PORT = ROOT / "mps"
MODEL = PORT / "Hunyuan3D-2.1"
WEIGHTS = PORT / "weights" / "Hunyuan3D-2.1"
RESULTS = ROOT / "Results"
SOURCE = "tencent/Hunyuan3D-2.1"
LITE = os.environ.get("QUEENS_LITE") == "1"
STEPS, GRID = (24, 128) if LITE else (30, 192)
# Keep the diffusion inputs at the six views the paint model expects.
# Render and bake in smaller buffers when using the low memory option.
BAKE = dict(max_num_view=6, resolution=256, render_size=512 if LITE else 1024,
            texture_size=1024 if LITE else 2048)
ART = KIT / "Originals" if (KIT / "Originals").is_dir() else KIT.parents[1] / "assets/creatures/bosses"
QUEENS = {
    "bunian_queen": ("Bunian Queen", 337),
    "thousand_lamps": ("Queen of a Thousand Lamps", 1709),
}
# The compatibility layer must be imported before PyTorch. No Gradio process
# or public sharing link is required for either stage.
sys.path.insert(0, str(PORT))
for component in ("", "hy3dshape", "hy3dpaint"):
    sys.path.insert(1, str(MODEL / component))


def install(stage):
    from huggingface_hub import snapshot_download
    import torch

    if not torch.backends.mps.is_available():
        raise SystemExit("Metal is unavailable. Use a native arm64 Python and update macOS before downloading weights.")
    WEIGHTS.mkdir(exist_ok=True, parents=True)
    if stage == "shape":
        snapshot_download(SOURCE, local_dir=WEIGHTS, max_workers=2, allow_patterns=[
            "hunyuan3d-dit-v2-1/*", "hunyuan3d-vae-v2-1/*", "README*", "LICENSE*",
        ])
        checkpoint = WEIGHTS / "hunyuan3d-dit-v2-1" / "model.fp16.ckpt"
        if not checkpoint.is_file():
            raise SystemExit(f"The fp16 checkpoint is missing from {checkpoint.parent}. Run S again.")
    else:
        snapshot_download(SOURCE, local_dir=WEIGHTS, max_workers=2,
                          allow_patterns=["hunyuan3d-paintpbr-v2-1/*"])
        dino = Path(snapshot_download("facebook/dinov2-giant", max_workers=2,
                                      allow_patterns=["*.json", "*.safetensors"]))
        if not list(dino.glob("*.safetensors")):
            snapshot_download("facebook/dinov2-giant", max_workers=2,
                              allow_patterns=["*.json", "pytorch_model*.bin"])
        ckpt = MODEL / "hy3dpaint" / "ckpt" / "RealESRGAN_x4plus.pth"
        ckpt.parent.mkdir(exist_ok=True, parents=True)
        if not ckpt.is_file() or ckpt.stat().st_size < 60_000_000:
            url = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth"
            partial = ckpt.with_suffix(".part")
            subprocess.run(["/usr/bin/curl", "-fL", "--retry", "2", "--proto", "=https",
                            "--output", str(partial), url], check=True)
            if partial.stat().st_size < 60_000_000:
                raise SystemExit("Incomplete texture weights. Run T again.")
            partial.replace(ckpt)
        import paint
        ok, detail = paint.availability()
        if not ok:
            raise SystemExit(detail)
    (ROOT / f"{stage}.ready").write_text(SOURCE + "\n")


def sculpt(device, image, seed, destination):
    import compat_patches
    import torch
    from hy3dshape.pipelines import Hunyuan3DDiTFlowMatchingPipeline

    compat_patches.patch_scheduler_timestep_lookup()
    pipeline = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained(
        str(WEIGHTS), subfolder="hunyuan3d-dit-v2-1", variant="fp16",
        device=device.device, dtype=device.dtype, use_safetensors=False,
    )
    pipeline.to(device.device)
    with torch.inference_mode():
        meshes = pipeline(image=image, num_inference_steps=STEPS, octree_resolution=GRID,
                          guidance_scale=5.0, generator=torch.Generator(device="cpu").manual_seed(seed))
    model = meshes[0] if isinstance(meshes, (list, tuple)) else meshes
    mesh = getattr(model, "mesh", model)
    if not len(mesh.faces):
        raise SystemExit("The shape is empty. Select the queen again to try a different seed.")
    # Keep the original and a smaller viewing copy. Thin lamp chains, pointed
    # ears and the flower crown are particularly sensitive to simplification.
    final = destination / "Sculpt.glb"
    temp = destination / "working.glb"
    mesh.export(str(temp))
    temp.replace(final)
    print(f"Saved {final}   ·   {len(mesh.faces):,} faces")
    try:
        if len(mesh.faces) > 22000:
            mesh.simplify_quadric_decimation(face_count=22000).export(str(destination / "Light.glb"))
    except Exception as error:
        print(f"The full shape is safe. Could not make the optional light copy ({error}).")
    return final


def colour(device, image, original, destination):
    import paint
    import trimesh

    # The port reads OBJ when it bakes the texture. Never give the remesher
    # the master or overwrite a previous paint job.
    obj = destination / "Input.obj"
    mesh = trimesh.load(str(original), force="mesh", process=False)
    mesh.export(str(obj))
    result = paint.texture_mesh(
        mesh_path=str(obj), image=image, b=device, preset="safe",
        overrides=BAKE,
        use_remesh=len(mesh.faces) > 40000, output_dir=str(destination),
    )
    if result.get("glb"):
        final = destination / "Painted.glb"
        Path(result["glb"]).replace(final)
        return final
    print("The port exported OBJ and its material maps. Keep them together.")
    return Path(result["obj"])


def create(action):
    from PIL import Image
    import backend
    import compat_patches

    device = backend.detect(force_raster="torch")
    if device.kind != "mps":
        raise SystemExit("The Apple GPU was not detected. Use the arm64 build of Python and PyTorch.")
    compat_patches.apply(device)
    key = "bunian_queen" if action in ("1", "3") else "thousand_lamps"
    title, seed = QUEENS[key]
    folder = RESULTS / title
    stamp = time.strftime("%Y-%m-%d %H.%M.%S")
    image = Image.open(ART / f"{key}.webp").convert("RGBA")
    if image.getchannel("A").getextrema()[0] != 0:
        raise SystemExit("This reference needs its original transparent background.")
    # The small local preview reads no server URLs. All folders stay outside
    # the browser game's published files and all real player saves.
    attempts = sorted(p for p in folder.glob("Shape *") if p.is_dir())
    shapes = [p / "Sculpt.glb" for p in attempts if (p / "Sculpt.glb").is_file()]
    painting = action in ("3", "4")
    if painting and not shapes:
        raise SystemExit(f"Sculpt {title} first.")
    if painting:
        original = shapes[-1]
        destination = original.parent / ("Paint " + stamp)
        print(f"Painting {original}. The original will stay intact.")
    else:
        seed += len(attempts)
        destination = folder / ("Shape " + stamp)
        print(f"Sculpting {title}   ·   {STEPS} steps   ·   grid {GRID}   ·   seed {seed}")
    destination.mkdir(parents=True, exist_ok=False)
    if painting:
        final = colour(device, image, original, destination)
        options = dict(source=str(original.relative_to(RESULTS)), preset="safe", **BAKE)
    else:
        final = sculpt(device, image, seed, destination)
        options = dict(seed=seed, steps=STEPS, guidance=5, grid=GRID)
    (destination / "Session.json").write_text(json.dumps(
        dict(model=SOURCE, boss=key, device=device.kind, lite=LITE, output=final.name, **options), indent=2))
    print(f"Ready   ·   {final}")
    if final.suffix.lower() == ".glb":
        print("Open Start here.html and drop this GLB on the viewer to rotate it.")
    subprocess.run(["/usr/bin/open", "-R", str(final)], check=False)


if __name__ == "__main__":
    if sys.platform != "darwin" or os.uname().machine != "arm64":
        raise SystemExit("This workshop runs on Apple Silicon macOS.")
    ROOT.mkdir(mode=0o700, exist_ok=True)
    with (ROOT / ".busy").open("a") as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            raise SystemExit("A generation is already running. Finish it before using the GPU again.")
        if sys.argv[1:] in (["install", "shape"], ["install", "paint"]):
            install(sys.argv[2])
        elif len(sys.argv) == 3 and sys.argv[1] == "create" and sys.argv[2] in ("1", "2", "3", "4"):
            create(sys.argv[2])
        else:
            raise SystemExit("Open Queens.command to choose a task.")
