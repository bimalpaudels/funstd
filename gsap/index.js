// funstd/gsap — 1:1 GSAP + ScrollTrigger mount adapter.
//
// Zero import-time side effects: ScrollTrigger is registered lazily on first
// scroll action use. Every mount action wraps its tweens/triggers in
// `gsap.context(() => ..., el)` so `destroy()` cleanly reverts all inline
// styles, kills tweens, and tears down ScrollTriggers.

import gsap from "gsap";
import { ScrollTrigger } from "gsap-scrolltrigger";

let scrollRegistered = false;
function ensureScrollTrigger() {
  if (!scrollRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    scrollRegistered = true;
  }
}

function clean(obj) {
  if (!obj) return {};
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null) out[k] = v;
  }
  return out;
}

function buildScrollTrigger(el, scroll) {
  ensureScrollTrigger();
  const s = clean(scroll);
  const st = {
    trigger: s.trigger ? (el.querySelector(s.trigger) || s.trigger) : el,
    start: s.start ?? "top 85%",
  };
  if (s.end !== undefined) st.end = s.end;
  if (s.scrub !== undefined) st.scrub = s.scrub === 0 ? true : s.scrub;
  if (s.pin !== undefined) st.pin = s.pin;
  if (s.markers !== undefined) st.markers = s.markers;
  if (s.once !== undefined) st.once = s.once;
  if (s.toggleActions !== undefined) st.toggleActions = s.toggleActions;
  return st;
}

function makeCtxAction(el, setup) {
  let ctx = gsap.context(() => setup(), el);
  return {
    update(...nextArgs) {
      ctx.revert();
      ctx = gsap.context(() => setup(...nextArgs), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

// --- Core Tweens ---

export function from(el, vars) {
  const run = (v) => gsap.from(el, { duration: 0.5, ease: "power2.out", ...clean(v) });
  let ctx = gsap.context(() => run(vars), el);
  return {
    update(nextVars) {
      ctx.revert();
      ctx = gsap.context(() => run(nextVars), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

// `to` retweens smoothly from the current visual state on reactive updates
// instead of reverting first (which would snap back before tweening).
export function to(el, vars) {
  const run = (v) => gsap.to(el, { duration: 0.45, ease: "power2.out", overwrite: "auto", ...clean(v) });
  let tween = run(vars);
  return {
    update(nextVars) {
      tween = run(nextVars);
    },
    destroy() {
      tween?.kill();
    },
  };
}

export function fromTo(el, fromVars, toVars) {
  const run = (f, t) =>
    gsap.fromTo(el, clean(f), { duration: 0.5, ease: "power2.out", ...clean(t) });
  let ctx = gsap.context(() => run(fromVars, toVars), el);
  return {
    update(nextFrom, nextTo) {
      ctx.revert();
      ctx = gsap.context(() => run(nextFrom, nextTo), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function set(el, vars) {
  let ctx = gsap.context(() => gsap.set(el, clean(vars)), el);
  return {
    update(nextVars) {
      ctx.revert();
      ctx = gsap.context(() => gsap.set(el, clean(nextVars)), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function stagger(el, vars) {
  const run = (v) => {
    const targets = el.children && el.children.length ? [...el.children] : [el];
    gsap.from(targets, { duration: 0.5, ease: "power2.out", stagger: 0.08, ...clean(v) });
  };
  let ctx = gsap.context(() => run(vars), el);
  return {
    update(nextVars) {
      ctx.revert();
      ctx = gsap.context(() => run(nextVars), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function staggerTo(el, vars) {
  const run = (v) => {
    const targets = el.children && el.children.length ? [...el.children] : [el];
    gsap.to(targets, { duration: 0.45, ease: "power2.out", stagger: 0.08, overwrite: "auto", ...clean(v) });
  };
  let tween;
  let ctx = gsap.context(() => { tween = run(vars); }, el);
  return {
    update(nextVars) {
      run(nextVars);
    },
    destroy() {
      tween?.kill();
      ctx.revert();
    },
  };
}

// --- ScrollTrigger ---

export function scrollFrom(el, vars, scroll) {
  const run = (v, s) =>
    gsap.from(el, {
      duration: 0.6,
      ease: "power2.out",
      ...clean(v),
      scrollTrigger: buildScrollTrigger(el, s),
    });
  let ctx = gsap.context(() => run(vars, scroll), el);
  return {
    update(nextVars, nextScroll) {
      ctx.revert();
      ctx = gsap.context(() => run(nextVars, nextScroll), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function scrollTo(el, vars, scroll) {
  const run = (v, s) =>
    gsap.to(el, {
      duration: 0.6,
      ease: "none",
      ...clean(v),
      scrollTrigger: buildScrollTrigger(el, s),
    });
  let ctx = gsap.context(() => run(vars, scroll), el);
  return {
    update(nextVars, nextScroll) {
      ctx.revert();
      ctx = gsap.context(() => run(nextVars, nextScroll), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function scrollFromTo(el, fromVars, toVars, scroll) {
  const run = (f, t, s) =>
    gsap.fromTo(el, clean(f), {
      duration: 0.6,
      ease: "none",
      ...clean(t),
      scrollTrigger: buildScrollTrigger(el, s),
    });
  let ctx = gsap.context(() => run(fromVars, toVars, scroll), el);
  return {
    update(nextFrom, nextTo, nextScroll) {
      ctx.revert();
      ctx = gsap.context(() => run(nextFrom, nextTo, nextScroll), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function scrollStagger(el, vars, scroll) {
  const run = (v, s) => {
    const targets = el.children && el.children.length ? [...el.children] : [el];
    gsap.from(targets, {
      duration: 0.55,
      ease: "power2.out",
      stagger: 0.08,
      ...clean(v),
      scrollTrigger: buildScrollTrigger(el, s),
    });
  };
  let ctx = gsap.context(() => run(vars, scroll), el);
  return {
    update(nextVars, nextScroll) {
      ctx.revert();
      ctx = gsap.context(() => run(nextVars, nextScroll), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function scrollReveal(el, vars) {
  return scrollFrom(
    el,
    { opacity: 0, y: 28, duration: 0.65, ease: "power2.out", ...clean(vars) },
    { start: "top 85%", once: true },
  );
}

export function refreshScroll() {
  ensureScrollTrigger();
  ScrollTrigger.refresh();
}

// --- Multi-element Timelines ---

function applyTimelineSteps(tl, steps) {
  for (const step of steps || []) {
    const mode = step.mode || "from";
    const v = clean(step.vars);
    const pos = step.at ?? undefined;
    if (mode === "to") {
      tl.to(step.target, v, pos);
    } else if (mode === "fromTo") {
      tl.fromTo(step.target, v, clean(step.toVars), pos);
    } else if (mode === "set") {
      tl.set(step.target, v, pos);
    } else {
      tl.from(step.target, v, pos);
    }
  }
}

export function timeline(el, steps) {
  return timelineWith(el, {}, steps);
}

export function timelineWith(el, config, steps) {
  const run = (cfg, st) => {
    const c = clean(cfg);
    const tlOpts = { defaults: {} };
    if (c.ease !== undefined) tlOpts.defaults.ease = c.ease;
    if (c.duration !== undefined) tlOpts.defaults.duration = c.duration;
    if (c.repeat !== undefined) tlOpts.repeat = c.repeat;
    if (c.yoyo !== undefined) tlOpts.yoyo = c.yoyo;
    if (c.delay !== undefined) tlOpts.delay = c.delay;
    if (c.repeatDelay !== undefined) tlOpts.repeatDelay = c.repeatDelay;
    const tl = gsap.timeline(tlOpts);
    applyTimelineSteps(tl, st);
  };
  let ctx = gsap.context(() => run(config, steps), el);
  return {
    update(nextCfg, nextSteps) {
      ctx.revert();
      ctx = gsap.context(() => run(nextCfg, nextSteps), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

export function scrollTimeline(el, steps, scroll) {
  const run = (st, sc) => {
    const tl = gsap.timeline({
      scrollTrigger: buildScrollTrigger(el, sc),
    });
    applyTimelineSteps(tl, st);
  };
  let ctx = gsap.context(() => run(steps, scroll), el);
  return {
    update(nextSteps, nextScroll) {
      ctx.revert();
      ctx = gsap.context(() => run(nextSteps, nextScroll), el);
    },
    destroy() {
      ctx.revert();
    },
  };
}

// --- Interactive Hover ---

export function hover(el, enterVars, leaveVars) {
  let enter = clean(enterVars);
  let leave = clean(leaveVars);
  let tween = null;

  const onEnter = () => {
    tween = gsap.to(el, { duration: 0.25, ease: "power2.out", overwrite: "auto", ...enter });
  };
  const onLeave = () => {
    tween = gsap.to(el, { duration: 0.3, ease: "power2.out", overwrite: "auto", ...leave });
  };

  el.addEventListener("pointerenter", onEnter);
  el.addEventListener("pointerleave", onLeave);

  return {
    update(nextEnter, nextLeave) {
      enter = clean(nextEnter);
      leave = clean(nextLeave);
    },
    destroy() {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      tween?.kill();
    },
  };
}
