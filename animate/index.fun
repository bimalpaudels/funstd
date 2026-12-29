// funstd/animate — Zero-JS keyframe animations and enter/exit transition presets.

// --- Keyframes ---

pub keyframes popIn 180ms cubic-bezier(0.16, 1, 0.3, 1) {
  from {
    opacity: 0
    transform: scale(0.95) translateY(4px)
  }
  to {
    opacity: 1
    transform: scale(1) translateY(0)
  }
}

pub keyframes popOut 140ms ease-in forwards {
  from {
    opacity: 1
    transform: scale(1) translateY(0)
  }
  to {
    opacity: 0
    transform: scale(0.95) translateY(4px)
  }
}

pub keyframes fadeIn 200ms ease-out {
  from {
    opacity: 0
  }
  to {
    opacity: 1
  }
}

pub keyframes fadeOut 150ms ease-in forwards {
  from {
    opacity: 1
  }
  to {
    opacity: 0
  }
}

pub keyframes slideUp 220ms cubic-bezier(0.16, 1, 0.3, 1) {
  from {
    opacity: 0
    transform: translateY(12px)
  }
  to {
    opacity: 1
    transform: translateY(0)
  }
}

pub keyframes slideDown 220ms cubic-bezier(0.16, 1, 0.3, 1) {
  from {
    opacity: 0
    transform: translateY(-12px)
  }
  to {
    opacity: 1
    transform: translateY(0)
  }
}

pub keyframes slideLeft 220ms cubic-bezier(0.16, 1, 0.3, 1) {
  from {
    opacity: 0
    transform: translateX(16px)
  }
  to {
    opacity: 1
    transform: translateX(0)
  }
}

pub keyframes slideRight 220ms cubic-bezier(0.16, 1, 0.3, 1) {
  from {
    opacity: 0
    transform: translateX(-16px)
  }
  to {
    opacity: 1
    transform: translateX(0)
  }
}

pub keyframes shimmer 1.6s ease-in-out infinite {
  0%, 100% {
    opacity: 0.45
  }
  50% {
    opacity: 1
  }
}

pub keyframes shake 360ms ease-in-out {
  0%, 100% {
    transform: translateX(0)
  }
  20%, 60% {
    transform: translateX(-6px)
  }
  40%, 80% {
    transform: translateX(6px)
  }
}

pub keyframes wiggle 400ms ease-in-out {
  0%, 100% {
    transform: rotate(0deg)
  }
  25% {
    transform: rotate(-4deg)
  }
  75% {
    transform: rotate(4deg)
  }
}

// --- Enter / Exit Transition Style Presets ---

pub style fade {
  transition
  duration: 200
  ease: out
  starting {
    opacity: 0
  }
  exit {
    opacity: 0
  }
}

pub style pop {
  transition
  duration: 200
  ease: out
  starting {
    opacity: 0
    scale: 95
    translate.y: 1
  }
  exit {
    opacity: 0
    scale: 95
    translate.y: 1
  }
}

pub style toast {
  transition
  duration: 220
  ease: out
  starting {
    opacity: 0
    translate.y: 3
  }
  exit {
    opacity: 0
    translate.y: 3
  }
}

pub style dropdown {
  transition
  duration: 150
  ease: out
  starting {
    opacity: 0
    scale: 95
  }
  exit {
    opacity: 0
    scale: 95
  }
}

pub style drawer {
  transition
  duration: 250
  ease: out
  starting {
    opacity: 0
    translate.x: 6
  }
  exit {
    opacity: 0
    translate.x: 6
  }
}

pub style backdrop {
  transition
  duration: 200
  ease: out
  starting {
    opacity: 0
  }
  exit {
    opacity: 0
  }
}

pub style skeleton {
  animate: shimmer
}
