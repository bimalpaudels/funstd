# funstd

Standard library of `.fun` UI, animation, and interop modules.

## Packages

- **`github.com/bimalpaudels/funstd/animate`** — Zero-JS `pub keyframes` (`popIn`, `popOut`, `fadeIn`, `fadeOut`, `slideUp`, `slideDown`, `slideLeft`, `slideRight`, `shimmer`, `shake`, `wiggle`) and composable enter/exit `pub style` presets (`fade`, `pop`, `toast`, `dropdown`, `drawer`, `backdrop`, `skeleton`).
- **`github.com/bimalpaudels/funstd/ui`** — shadcn-style UI primitives: `pub style` presets (`btn`, `btnPrimary`, `btnSecondary`, `btnOutline`, `btnGhost`, `btnDestructive`, `card`, `badge`, `input`, `label`, `kbd`, `separator`) and `pub view` components (`Card`, `Modal` via native `<dialog>`, `Toast` with enter/exit, `Tabs`, `Accordion`, `Alert`, `Skeleton`, `Dropdown` with click-outside + exit). Enter/exit animations reuse `animate`; the only JS is a tiny zero-npm `clickOutside` helper (`ui/dom.js`).
- **`github.com/bimalpaudels/funstd/gsap`** — Typed GSAP + ScrollTrigger `mount` actions (`from`, `to`, `fromTo`, `set`, `stagger`, `timeline`, `hover`, `scrollReveal`) with `gsap.context()` cleanup and zero import side effects.
- **`github.com/bimalpaudels/funstd/supabase`** — Typed Supabase Auth, PostgREST Database, Realtime (`mount subscribeTable`), and Storage with auto-awaited `async fn` calls, opaque `supabase.Client` handles (`createClient` / `createServerClient` for multi-instance CSR and isolated SSR), and zero import side effects.

## Usage

Install only the submodules you need (each is independently versioned and cached):

```sh
fun get github.com/bimalpaudels/funstd/animate
fun get github.com/bimalpaudels/funstd/ui
fun get github.com/bimalpaudels/funstd/gsap
fun get github.com/bimalpaudels/funstd/supabase
```

Then import only the subpackages you need:

```fun
import anim "github.com/bimalpaudels/funstd/animate"
import ui "github.com/bimalpaudels/funstd/ui"
import gsap "github.com/bimalpaudels/funstd/gsap"

view App {
  state show = true

  column(p: 6, gap: 4) {
    button "Toggle" (ui.btn, ui.btnPrimary) on click {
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

See [`examples/demo.fun`](examples/demo.fun) for `animate`, `ui`, and `gsap`
used together (local development replaces the pinned module via
`examples/fun.mod`). The `gsap` subpackage additionally pins the `gsap` ESM
bundle (`pkg gsap …`) in your `fun.mod` — see [`examples/fun.mod`](examples/fun.mod).

## License

MIT
