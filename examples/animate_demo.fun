import anim "github.com/bimalpaudels/funstd/animate"

view App {
  state showCard = true
  state showToast = false
  state shaking = false

  column(min.h: screen, bg: zinc.950, text: zinc.100, p: 8, gap: 6, max.w: xl, mx: auto) {
    text "funstd/animate demo" (as: h1, text: 2xl, font: bold)

    row(gap: 3) {
      button showCard ? "Hide card" : "Show card" (px: 4, py: 2, rounded: lg, bg: indigo.600, text: white, font: medium) on click {
        showCard = !showCard
      }
      button "Show toast" (px: 4, py: 2, rounded: lg, bg: zinc.800, text: zinc.100, font: medium) on click {
        showToast = true
      }
      button "Shake" (px: 4, py: 2, rounded: lg, bg: zinc.800, text: zinc.100, font: medium) on click {
        shaking = !shaking
      }
    }

    if showCard {
      box(anim.pop, p: 6, rounded: 2xl, bg: zinc.900, border, border: zinc.800) {
        text "Pop enter & exit transition" (text: lg, font: semibold)
      }
    }

    box(p: 4, rounded: xl, bg: zinc.900, border, border: zinc.800, animate: shaking ? anim.shake : anim.fadeIn) {
      text "Keyframe animation target"
    }

    box(anim.skeleton, h: 12, rounded: xl, bg: zinc.800)

    if showToast {
      row(anim.toast, items: center, justify: between, p: 4, rounded: xl, bg: emerald.950, border, border: emerald.800) {
        text "Saved cleanly!" (text: emerald.200)
        button "Dismiss" (text: sm, text: emerald.300) on click {
          showToast = false
        }
      }
    }
  }
}
