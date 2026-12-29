// funstd/gsap — 1:1 GSAP + ScrollTrigger mount adapter.
//
// Zero import-time side effects: ScrollTrigger is registered lazily when any
// `scroll` option is supplied. Every mount action wraps its tweens/triggers
// in `gsap.context(() => ..., el)` so `destroy()` cleanly reverts inline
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

// Convert a .fun Vars object into GSAP vars, translating `scroll` -> `scrollTrigger`.
function toGsapVars(el, vars, defaults = {}) {
  const raw = clean(vars);
  const scroll = raw.scroll;
  delete raw.scroll;
  const out = { ...defaults, ...raw };
  if (scroll) {
    out.scrollTrigger = buildScrollTrigger(el, scroll);
  }
  return out;
}

// --- Core Tweens (each supports optional `scroll: ScrollConfig`) ---

export function from(el, vars) {
  const run = (v) => gsap.from(el, toGsapVars(el, v, { duration: 0.5, ease: "power2.out" }));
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

// `to` retweens smoothly in place on reactive updates when not scroll-driven.
export function to(el, vars) {
  const isScroll = (v) => Boolean(v && v.scroll);
  let ctx = null;
  let tween = null;

  const start = (v) => {
    if (isScroll(v)) {
      ctx = gsap.context(() => gsap.to(el, toGsapVars(el, v, { duration: 0.6, ease: "none" })), el);
    } else {
      tween = gsap.to(el, toGsapVars(el, v, { duration: 0.45, ease: "power2.out", overwrite: "auto" }));
    }
  };
  start(vars);

  return {
    update(nextVars) {
      if (ctx) {
        ctx.revert();
        ctx = null;
      }
      if (isScroll(nextVars)) {
        tween?.kill();
        tween = null;
        start(nextVars);
      } else {
        tween = gsap.to(el, toGsapVars(el, nextVars, { duration: 0.45, ease: "power2.out", overwrite: "auto" }));
      }
    },
    destroy() {
      tween?.kill();
      ctx?.revert();
    },
  };
}

export function fromTo(el, fromVars, toVars) {
  const run = (f, t) => {
    const fClean = clean(f);
    delete fClean.scroll;
    const defaultEase = t && t.scroll ? "none" : "power2.out";
    gsap.fromTo(el, fClean, toGsapVars(el, t, { duration: 0.5, ease: defaultEase }));
  };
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
  const run = (v) => {
    const c = clean(v);
    delete c.scroll;
    gsap.set(el, c);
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

export function stagger(el, vars) {
  const run = (v) => {
    const targets = el.children && el.children.length ? [...el.children] : [el];
    gsap.from(targets, toGsapVars(el, v, { duration: 0.5, ease: "power2.out", stagger: 0.08 }));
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
    gsap.to(targets, toGsapVars(el, v, { duration: 0.45, ease: "power2.out", stagger: 0.08, overwrite: "auto" }));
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

export function scrollReveal(el, vars) {
  const merged = {
    opacity: 0,
    y: 28,
    duration: 0.65,
    ease: "power2.out",
    ...clean(vars),
    scroll: { start: "top 85%", once: true, ...clean(vars?.scroll) },
  };
  return from(el, merged);
}

export function refreshScroll() {
  ensureScrollTrigger();
  ScrollTrigger.refresh();
}

// --- Multi-element Timelines (supports optional `config.scroll`) ---

export function timeline(el, steps, config = {}) {
  const run = (st, cfg) => {
    const c = clean(cfg);
    const tlOpts = { defaults: {} };
    if (c.ease !== undefined) tlOpts.defaults.ease = c.ease;
    if (c.duration !== undefined) tlOpts.defaults.duration = c.duration;
    if (c.repeat !== undefined) tlOpts.repeat = c.repeat;
    if (c.yoyo !== undefined) tlOpts.yoyo = c.yoyo;
    if (c.delay !== undefined) tlOpts.delay = c.delay;
    if (c.repeatDelay !== undefined) tlOpts.repeatDelay = c.repeatDelay;
    if (c.scroll) tlOpts.scrollTrigger = buildScrollTrigger(el, c.scroll);

    const tl = gsap.timeline(tlOpts);
    for (const step of st || []) {
      const mode = step.mode || "from";
      const v = clean(step.vars);
      delete v.scroll;
      const pos = step.at || undefined;
      if (mode === "to") {
        tl.to(step.target, v, pos);
      } else if (mode === "fromTo") {
        const tv = clean(step.toVars);
        delete tv.scroll;
        tl.fromTo(step.target, v, tv, pos);
      } else if (mode === "set") {
        tl.set(step.target, v, pos);
      } else {
        tl.from(step.target, v, pos);
      }
    }
  };
  let ctx = gsap.context(() => run(steps, config), el);
  return {
    update(nextSteps, nextCfg) {
      ctx.revert();
      ctx = gsap.context(() => run(nextSteps, nextCfg), el);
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
