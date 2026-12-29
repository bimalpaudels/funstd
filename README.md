# funstd

Standard library of `.fun` UI, animation, and interop modules.

## Packages

- **`github.com/bimalpaudels/funstd/animate`** — Zero-JS `pub keyframes` (`popIn`, `popOut`, `fadeIn`, `fadeOut`, `slideUp`, `slideDown`, `slideLeft`, `slideRight`, `shimmer`, `shake`, `wiggle`) and composable enter/exit `pub style` presets (`fade`, `pop`, `toast`, `dropdown`, `drawer`, `backdrop`, `skeleton`).
- **`github.com/bimalpaudels/funstd/ui`** — shadcn-style UI primitives, composable `pub style` presets, and accessible interactive `pub view` components.
- **`github.com/bimalpaudels/funstd/gsap`** — Typed GSAP `mount` actions (`from`, `to`, `stagger`, `scrollReveal`) with automatic cleanup and reactive updates.

## Usage

Pin `funstd` in your `fun.mod`:

```sh
fun get github.com/bimalpaudels/funstd
```

Then import only the subpackages you need:

```fun
import anim "github.com/bimalpaudels/funstd/animate"

view App {
  state show = true

  column(p: 6, gap: 4) {
    button "Toggle" (px: 4, py: 2, rounded: lg, bg: indigo.600, text: white) on click {
      show = !show
    }

    if show {
      box(anim.pop, p: 4, rounded: xl, bg: zinc.900, text: white) {
        text "Smooth enter & exit with zero JS"
      }
    }
  }
}
```

## License

MIT
