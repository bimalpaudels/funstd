// funstd/gsap — 1:1 typed GSAP + ScrollTrigger mount actions for .fun.
//
// Zero import-time side effects: ScrollTrigger is registered lazily on the
// first scroll-* action mount, and every action runs inside `gsap.context()`
// so unmounting reverts inline styles, kills tweens, and cleans ScrollTriggers.

pub model Vars {
  // Transforms
  x: Float?
  y: Float?
  xPercent: Float?
  yPercent: Float?
  scale: Float?
  scaleX: Float?
  scaleY: Float?
  rotation: Float?
  rotationX: Float?
  rotationY: Float?
  skewX: Float?
  skewY: Float?
  transformOrigin: String?

  // Visual & layout CSS
  opacity: Float?
  autoAlpha: Float?
  backgroundColor: String?
  color: String?
  borderColor: String?
  borderRadius: String?
  width: String?
  height: String?
  clipPath: String?
  filter: String?

  // Timing & playback
  duration: Float?
  delay: Float?
  ease: String?
  stagger: Float?
  repeat: Int?
  yoyo: Bool?
  repeatDelay: Float?
  overwrite: String?
  immediateRender: Bool?
}

pub model ScrollConfig {
  trigger: String?
  start: String?
  end: String?
  scrub: Float?
  pin: Bool?
  markers: Bool?
  once: Bool?
  toggleActions: String?
}

pub model Step {
  target: String
  mode: String?
  vars: Vars
  toVars: Vars?
  at: String?
}

pub model TimelineConfig {
  repeat: Int?
  yoyo: Bool?
  delay: Float?
  repeatDelay: Float?
  ease: String?
  duration: Float?
}

// --- Core Tweens ---

pub extern fn from(el: Element, vars: Vars) from "./index.js"
pub extern fn to(el: Element, vars: Vars) from "./index.js"
pub extern fn fromTo(el: Element, fromVars: Vars, toVars: Vars) from "./index.js"
pub extern fn set(el: Element, vars: Vars) from "./index.js"
pub extern fn stagger(el: Element, vars: Vars) from "./index.js"
pub extern fn staggerTo(el: Element, vars: Vars) from "./index.js"

// --- ScrollTrigger ---

pub extern fn scrollFrom(el: Element, vars: Vars, scroll: ScrollConfig) from "./index.js"
pub extern fn scrollTo(el: Element, vars: Vars, scroll: ScrollConfig) from "./index.js"
pub extern fn scrollFromTo(el: Element, fromVars: Vars, toVars: Vars, scroll: ScrollConfig) from "./index.js"
pub extern fn scrollStagger(el: Element, vars: Vars, scroll: ScrollConfig) from "./index.js"
pub extern fn scrollReveal(el: Element, vars: Vars) from "./index.js"
pub extern fn refreshScroll() from "./index.js"

// --- Multi-element Timelines ---

pub fn step(target: String, vars: Vars, at: String = "") -> Step {
  return { target: target, mode: "from", vars: vars, at: at == "" ? null : at }
}

pub fn toStep(target: String, vars: Vars, at: String = "") -> Step {
  return { target: target, mode: "to", vars: vars, at: at == "" ? null : at }
}

pub fn fromToStep(target: String, fromVars: Vars, toVars: Vars, at: String = "") -> Step {
  return { target: target, mode: "fromTo", vars: fromVars, toVars: toVars, at: at == "" ? null : at }
}

pub fn setStep(target: String, vars: Vars, at: String = "") -> Step {
  return { target: target, mode: "set", vars: vars, at: at == "" ? null : at }
}

pub extern fn timeline(el: Element, steps: [Step]) from "./index.js"
pub extern fn timelineWith(el: Element, config: TimelineConfig, steps: [Step]) from "./index.js"
pub extern fn scrollTimeline(el: Element, steps: [Step], scroll: ScrollConfig) from "./index.js"

// --- Interactive Hover ---

pub extern fn hover(el: Element, enterVars: Vars, leaveVars: Vars) from "./index.js"
