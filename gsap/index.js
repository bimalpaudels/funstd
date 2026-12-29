// funstd/gsap — GSAP mount actions (index.js).
//
// Canonical GSAP entry points are exported as `from`, `to`, `stagger`, and
// `scrollReveal`; gsap/mod.fun binds them into .fun. Zero import side
// effects: importing this file only imports the gsap library — no tween,
// observer, or ScrollTrigger registration runs until an action is mounted.
//
// Every action returns an `{ update(nextVars), destroy() }` handle so the
// fun runtime can retween on reactive changes and clean up on unmount.
// Scroll animation uses IntersectionObserver instead of ScrollTrigger, so
// no plugin registration is needed at all.

import gsap from "gsap";

function clean(vars) {
  return Object.fromEntries(
    Object.entries(vars ?? {}).filter(([, value]) => value !== undefined),
  );
}

function makeTween(el, vars, mode) {
  const v = { duration: 0.4, ease: "power2.out", ...clean(vars) };
  return mode === "to" ? gsap.to(el, v) : gsap.from(el, v);
}

export function from(el, vars) {
  let tween = makeTween(el, vars, "from");
  return {
    update(nextVars) {
      tween.kill();
      tween = makeTween(el, nextVars, "from");
    },
    destroy() {
      tween.kill();
    },
  };
}

export function to(el, vars) {
  let tween = makeTween(el, vars, "to");
  return {
    update(nextVars) {
      tween.kill();
      tween = makeTween(el, nextVars, "to");
    },
    destroy() {
      tween.kill();
    },
  };
}

// Animates the element's children in sequence. `stagger` (seconds between
// children) defaults to 0.08; pass the remaining Vars fields as usual.
export function stagger(el, vars) {
  const targets = el.children && el.children.length ? [...el.children] : [el];
  const base = { duration: 0.4, ease: "power2.out", stagger: 0.08, ...clean(vars) };
  let tween = gsap.from(targets, base);
  return {
    update(nextVars) {
      tween.kill();
      tween = gsap.from(targets, { ...base, ...clean(nextVars) });
    },
    destroy() {
      tween.kill();
    },
  };
}

// Plays once when the element scrolls into view (threshold 0.2).
export function scrollReveal(el, vars) {
  const v = { duration: 0.6, ease: "power2.out", opacity: 0, y: 24, ...clean(vars) };
  let tween = null;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          tween?.kill();
          tween = gsap.from(el, v);
          observer.disconnect();
        }
      }
    },
    { threshold: 0.2 },
  );
  observer.observe(el);
  return {
    update(nextVars) {
      Object.assign(v, clean(nextVars));
    },
    destroy() {
      observer.disconnect();
      tween?.kill();
    },
  };
}
