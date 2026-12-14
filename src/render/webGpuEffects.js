// Loaded only after a player opts in. Keep WebGL terrain and its fallback
// fully operational while the adapter and pipelines are being negotiated.
const shader = `
struct Output {
  @builtin(position) pos: vec4f,
  @location(0) mark: vec3f,
  @location(1) colour: vec4f,
}
@vertex fn vs(@builtin(vertex_index) id: u32,
  @location(0) basis: vec4f, @location(1) shape: vec4f, @location(2) colour: vec4f) -> Output {
  let quad = vec2f(f32(id & 1u), f32(id >> 1u)) * 2.0 - vec2f(1.0);
  var o: Output;
  o.pos = vec4f(basis.xy + basis.zw * quad.x + shape.xy * quad.y, 0.0, 1.0);
  o.mark = vec3f(quad, shape.z);
  o.colour = colour;
  return o;
}
@fragment fn fs(i: Output) -> @location(0) vec4f {
  let d = length(i.mark.xy);
  var k = 1.0 - smoothstep(.73, 1.0, d);
  if (i.mark.z > 1.5) {
    k = 1.0 - smoothstep(0.0, 1.0, d);
  } else if (i.mark.z > .5) {
    k = (1.0 - smoothstep(.5, 1.0, abs(i.mark.x))) * (1.0 - smoothstep(.8, 1.0, abs(i.mark.y)));
  }
  return i.colour * k;
}`;

export async function webGpuEffects(bytes, lost) {
  const adapter = await navigator.gpu.requestAdapter({ powerPreference: 'low-power' });
  if (!adapter || adapter.isFallbackAdapter || adapter.info?.isFallbackAdapter) return null;
  const canvas = document.createElement('canvas'), surface = canvas.getContext('webgpu');
  if (!surface) return null;
  const device = await adapter.requestDevice();
  let alive = true;
  const fail = () => { if (alive) lost(); };
  device.lost.then(fail);
  device.addEventListener('uncapturederror', fail);
  const dispose = () => {
    if (!alive) return;
    alive = false;
    device.removeEventListener('uncapturederror', fail);
    surface.unconfigure();
    device.destroy();
    canvas.width = canvas.height = 1;
  };
  try {
    const format = navigator.gpu.getPreferredCanvasFormat();
    const module = device.createShaderModule({ code: shader });
    const stream = device.createBuffer({ size: bytes, usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST });
    const attributes = [0, 1, 2].map(i => ({ shaderLocation: i, offset: i * 16, format: 'float32x4' }));
    const pipelines = await Promise.all(['one-minus-src-alpha', 'one'].map(dstFactor => {
      const blend = { operation: 'add', srcFactor: 'one', dstFactor };
      return device.createRenderPipelineAsync({
        layout: 'auto', primitive: { topology: 'triangle-strip' },
        vertex: { module, entryPoint: 'vs', buffers: [{ arrayStride: 48, stepMode: 'instance', attributes }] },
        fragment: { module, entryPoint: 'fs', targets: [{ format, blend: { color: blend, alpha: blend } }] },
      });
    }));
    surface.configure({ device, format, alphaMode: 'premultiplied' });
    return {
      dispose,
      paint(data, count, width, height, additive) {
        if (!alive || width > device.limits.maxTextureDimension2D || height > device.limits.maxTextureDimension2D) return null;
        // Reuse one transparent target across layers. Avoid growing it again
        // for every single pixel of a pinch, up to the device's limit.
        if (width > canvas.width) canvas.width = Math.min(device.limits.maxTextureDimension2D, Math.ceil(width / 128) * 128);
        if (height > canvas.height) canvas.height = Math.min(device.limits.maxTextureDimension2D, Math.ceil(height / 128) * 128);
        device.queue.writeBuffer(stream, 0, data.buffer, 0, count * 48);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({ colorAttachments: [{
          view: surface.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0],
        }] });
        pass.setViewport(0, 0, width, height, 0, 1);
        pass.setPipeline(pipelines[additive ? 1 : 0]);
        pass.setVertexBuffer(0, stream);
        pass.draw(4, count);
        pass.end();
        device.queue.submit([encoder.finish()]);
        return canvas;
      },
    };
  } catch { dispose(); return null; }
}
