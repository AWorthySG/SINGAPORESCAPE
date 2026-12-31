// Context creation can fail even when a small WebGL demo works. In
// particular, multisampling, stencil and a discrete GPU are all optional.
// Keep a failed initialisation distinguishable from a failed import or draw.
export function graphicsError(code, message, cause) {
  const error = new Error(message);
  error.stage = code;
  if (cause) error.cause = cause;
  return error;
}

export function worldContext(canvas, compact, lowFx) {
  let reason = '';
  const rejected = event => { reason = event.statusMessage || reason; };
  canvas.addEventListener('webglcontextcreationerror', rejected);
  try {
    // Start with a tiny surface. The first frame sizes it to the actual
    // viewport and its device budget, once we have a usable renderer.
    canvas.width = canvas.height = 1;
    const options = { alpha: true, depth: true, premultipliedAlpha: true, preserveDrawingBuffer: false };
    if (!compact) {
      try {
        const gl = canvas.getContext('webgl', { ...options, antialias: !lowFx,
          stencil: true, powerPreference: 'high-performance' });
        if (gl && !gl.isContextLost()) return { gl, compact: false };
      } catch (error) { reason = error.message; }
    }
    try {
      const gl = canvas.getContext('webgl', { ...options, antialias: false, stencil: false });
      if (gl && !gl.isContextLost()) return { gl, compact: true };
    } catch (error) { reason = error.message; }
    throw graphicsError('context', reason || 'Could not open the world graphics buffer');
  } finally {
    canvas.removeEventListener('webglcontextcreationerror', rejected);
  }
}
