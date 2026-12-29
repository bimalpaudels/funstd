import anim "github.com/bimalpaudels/funstd/animate"
import ui "github.com/bimalpaudels/funstd/ui"
import gsap "github.com/bimalpaudels/funstd/gsap"

view Section(title: String) {
  column(gap: 3) {
    text title (as: h2, text: xl, font: semibold)
    slot
  }
}

view App {
  state showPop = true
  state shaking = false
  state showToast = false
  state modalOpen = false
  state tab = "Overview"
  state sortBy = "Newest"

  column(min.h: screen, bg: zinc.950, text: zinc.100, p: 8, gap: 10, max.w: 3xl, mx: auto) {
    column(gap: 2) mount gsap.fromVars({ opacity: 0.0, y: 24.0, duration: 0.6 }) {
      text "funstd combined demo" (as: h1, text: 3xl, font: bold)
      text "animate (zero-JS) + ui (shadcn-style) + gsap (typed mount actions)" (text: zinc.400)
      row(items: center, gap: 2) {
        text "Press" (text: sm, text: zinc.400)
        text "⌘K" (ui.kbd)
        text "to search" (text: sm, text: zinc.400)
      }
    }

    Section(title: "GSAP — stagger on mount") {
      row(gap: 4) mount gsap.stagger({ opacity: 0.0, y: 16.0, stagger: 0.08, duration: 0.5 }) {
        ui.Card(title: "Revenue") {
          text "$48.2k" (text: 2xl, font: bold)
          text "+12% this month" (text: sm, text: emerald.400)
        }
        ui.Card(title: "Signups") {
          text "1,204" (text: 2xl, font: bold)
          text "+8% this week" (text: sm, text: emerald.400)
        }
        ui.Card(title: "Churn") {
          text "1.8%" (text: 2xl, font: bold)
          text "-0.4 pts" (text: sm, text: emerald.400)
        }
      }
    }

    Section(title: "UI — buttons, badge, inputs") {
      row(items: center, gap: 2) {
        button "Default" (ui.btn)
        button "Primary" (ui.btnPrimary)
        button "Secondary" (ui.btnSecondary)
        button "Outline" (ui.btnOutline)
        button "Ghost" (ui.btnGhost)
        button "Destructive" (ui.btnDestructive)
        text "v0.1.0" (ui.badge)
      }
      column(gap: 2, max.w: md) {
        text "Display name" (ui.label)
        input(placeholder: "Ada Lovelace", ui.input)
      }
    }

    Section(title: "UI — Alert, Accordion, Skeleton") {
      ui.Alert(message: "Deployed to production.", kind: ui.AlertKind.Success)
      ui.Alert(message: "Watch out: staging is read-only.")
      ui.Accordion(items: [
        { title: "What is funstd/", body: "A standard library of .fun UI, animation, and interop modules." },
        { title: "Why zero-JS first?", body: "Keyframes and exit transitions ship as CSS — no runtime cost until GSAP is needed." },
        { title: "When GSAP?", body: "Stagger, scroll reveals, and physics-style motion belong in typed mount actions with cleanup." }
      ])
      column(gap: 2, max.w: md) {
        ui.Skeleton()
        ui.Skeleton()
      }
    }

    Section(title: "UI — Tabs, Dropdown, Toast, Modal") {
      ui.Tabs(tabs: ["Overview", "Billing", "Settings"], active: tab, onSelect: fn(t: String) {
        tab = t
      }) {
        ui.Card(title: tab) {
          text tab == "Billing" ? "Pro plan, $12/mo — renews Apr 1." : tab == "Settings" ? "Workspace, theme, and API keys." : "Usage and spend at a glance."
        }
      }

      row(items: center, gap: 3) {
        ui.Dropdown(label: "Sort by", items: ["Newest", "Oldest", "Name"], onSelect: fn(s: String) {
          sortBy = s
        })
        text "Sort: {sortBy}" (text: sm, text: zinc.400)
      }

      row(gap: 2) {
        button "Show toast" (ui.btnSecondary) on click {
          showToast = true
        }
        button "Open modal" (ui.btnPrimary) on click {
          modalOpen = true
        }
      }

      if showToast {
        ui.Toast(message: "Saved — exit animates out.", onDismiss: fn() {
          showToast = false
        })
      }

      ui.Modal(title: "Delete project?", open: modalOpen, onClose: fn() {
        modalOpen = false
      }) {
        text "This permanently removes the project and its data." (text: sm, text: zinc.400)
        slot actions {
          button "Cancel" (ui.btnGhost) on click {
            modalOpen = false
          }
          button "Delete" (ui.btnDestructive) on click {
            modalOpen = false
          }
        }
      }
    }

    Section(title: "animate — zero-JS enter/exit + keyframes") {
      row(gap: 3) {
        button showPop ? "Hide card" : "Show card" (ui.btnSecondary) on click {
          showPop = !showPop
        }
        button "Shake" (ui.btnSecondary) on click {
          shaking = !shaking
        }
      }

      if showPop {
        box(anim.pop, p: 4, rounded: xl, bg: zinc.900, border, border: zinc.800) {
          text "pop enter & exit, zero JS" (text: sm)
        }
      }

      box(p: 4, rounded: xl, bg: zinc.900, border, border: zinc.800, animate: shaking ? anim.shake : anim.fadeIn) {
        text "keyframe target (shake on demand)" (text: sm)
      }
    }

    Section(title: "GSAP — scroll reveal") {
      column(gap: 4) {
        box(h: 48, rounded: xl, bg: zinc.900, border, border: zinc.800) {
          text "Scroll down — the next block reveals itself." (p: 4, text: sm, text: zinc.500)
        }
        box(p: 6, rounded: 2xl, bg: indigo.600) mount gsap.scrollReveal({ opacity: 0.0, y: 32.0, duration: 0.7 }) {
          text "scrollReveal fired" (text: lg, font: semibold)
        }
        box(p: 6, rounded: 2xl, bg: zinc.900, border, border: zinc.800) mount gsap.to({ opacity: 0.6, duration: 1.2 }) {
          text "gsap.to on mount (opacity eases to 0.6)" (text: sm, text: zinc.400)
        }
      }
    }
  }
}
