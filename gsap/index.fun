// funstd/gsap — 1:1 typed GSAP + ScrollTrigger mount actions for .fun.
//
// Zero import-time side effects: ScrollTrigger is registered lazily when any
// `scroll: ScrollConfig` option is used, and every action runs inside
// `gsap.context()` so unmounting cleanly reverts inline styles, kills tweens,
// and tears down ScrollTriggers.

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

  // Timing, playback & ScrollTrigger
  duration: Float?
  delay: Float?
  ease: String?
  stagger: Float?
  repeat: Int?
  yoyo: Bool?
  repeatDelay: Float?
  overwrite: String?
  immediateRender: Bool?
  scroll: ScrollConfig?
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
  scroll: ScrollConfig?
}

pub extern from "./index.js" {
  fn from(el: Element, vars: Vars)
  fn to(el: Element, vars: Vars)
  fn fromTo(el: Element, fromVars: Vars, toVars: Vars)
  fn set(el: Element, vars: Vars)
  fn stagger(el: Element, vars: Vars)
  fn staggerTo(el: Element, vars: Vars)
  fn scrollReveal(el: Element, vars: Vars)
  fn timeline(el: Element, steps: [Step], config: TimelineConfig = {})
  fn hover(el: Element, enterVars: Vars, leaveVars: Vars)
  fn refreshScroll()
}
