/** Backing-store pixels per local drawing unit, including zoom and projection. */
export function rasterDensity(ctx) {
  const m = ctx.getTransform?.();
  return m ? Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)) : 1;
}
