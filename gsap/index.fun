// funstd/gsap — Typed GSAP mount actions.
//
// Each action is a `pub extern fn` mount directive, used qualified:
//
//   box() mount gsap.from({ opacity: 0.0, y: 24.0, duration: 0.6 })
//   column() mount gsap.stagger({ opacity: 0.0, y: 16.0, stagger: 0.08 })
//
// The JS side (index.js) exposes the canonical GSAP names — `from`, `to`,
// `stagger`, `scrollReveal`. Every action returns an `{ update, destroy }`
// handle, so reactive argument changes retween in place and unmounts kill
// tweens / observers. Importing this module runs nothing: no tween starts
// until an element mounts.

pub model Vars {
  opacity: Float?
  x: Float?
  y: Float?
  scale: Float?
  rotation: Float?
  duration: Float?
  delay: Float?
  ease: String?
  stagger: Float?
}

pub extern fn from(el: Element, vars: Vars) from "./index.js"
pub extern fn to(el: Element, vars: Vars) from "./index.js"
pub extern fn stagger(el: Element, vars: Vars) from "./index.js"
pub extern fn scrollReveal(el: Element, vars: Vars) from "./index.js"
