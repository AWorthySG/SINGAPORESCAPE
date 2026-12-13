// The published page receives an exact, content-addressed worker map at
// bundle time. Raw ES modules use the same paths relative to the game page.
const paths = typeof __AWA_WORKERS__ === 'undefined' ? null : __AWA_WORKERS__;
export function workerUrl(name) {
  return paths?.[name] || 'workers/' + name + '.js';
}
