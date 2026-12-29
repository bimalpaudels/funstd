// funstd/ui — tiny zero-npm DOM helpers (clickOutside only).
//
// clickOutside(el, onOutside) registers a capture-phase document click
// listener that fires `onOutside` for clicks outside `el`, and returns an
// { update, destroy } handle: destroy removes the listener. The fun runtime
// calls destroy automatically when the element unmounts.

export function clickOutside(el, onOutside) {
  function handler(event) {
    if (!el.contains(event.target)) {
      onOutside();
    }
  }
  document.addEventListener("click", handler, true);
  return {
    update() {},
    destroy() {
      document.removeEventListener("click", handler, true);
    },
  };
}
