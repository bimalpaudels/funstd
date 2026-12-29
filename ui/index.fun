// funstd/ui — shadcn-style style presets and interactive components.
//
// Presets are plain `pub style` blocks, so they compose with each other,
// with `funstd/animate` presets, and inline props at the call site:
//
//   button "Save" (ui.btn, ui.btnPrimary)
//   column(ui.card, p: 6) { ... }
//
// Components are `pub view`s, called qualified like `ui.Card(title: "...")`.
// Animations come from `funstd/animate`; the only JS here is `clickOutside`
// (see dom.js), used by Dropdown.

import anim "github.com/bimalpaudels/funstd/animate"

pub extern fn clickOutside(el: Element, onOutside: fn() -> Void) from "./dom.js"

// --- Button presets ---

style btnBase {
  inline.flex
  items: center
  justify: center
  gap: 2
  whitespace: nowrap
  rounded: lg
  px: 4
  py: 2
  text: sm
  font: medium
  cursor: pointer
}

pub style btn {
  btnBase
  bg: zinc.900
  text: zinc.50
  hover {
    bg: zinc.900/90
  }
  dark {
    bg: zinc.50
    text: zinc.900
    hover {
      bg: zinc.50/90
    }
  }
}

pub style btnPrimary {
  btn
}

pub style btnSecondary {
  btnBase
  bg: zinc.100
  text: zinc.900
  hover {
    bg: zinc.100/80
  }
  dark {
    bg: zinc.800
    text: zinc.50
    hover {
      bg: zinc.800/80
    }
  }
}

pub style btnOutline {
  btnBase
  border
  border: zinc.200
  bg: white
  text: zinc.950
  hover {
    bg: zinc.100
  }
  dark {
    bg: zinc.950
    border: zinc.800
    text: zinc.50
    hover {
      bg: zinc.800
    }
  }
}

pub style btnGhost {
  btnBase
  text: zinc.950
  hover {
    bg: zinc.100
  }
  dark {
    text: zinc.50
    hover {
      bg: zinc.800
    }
  }
}

pub style btnDestructive {
  btnBase
  bg: red.500
  text: white
  hover {
    bg: red.500/90
  }
}

// --- Surface & form presets ---

pub style card {
  rounded: xl
  border
  border: zinc.200
  bg: white
  text: zinc.950
  shadow: sm
  dark {
    border: zinc.800
    bg: zinc.950
    text: zinc.50
  }
}

pub style badge {
  inline.flex
  items: center
  gap: 1
  rounded: full
  border
  border: zinc.200
  px: 2.5
  py: 0.5
  text: xs
  font: semibold
  dark {
    border: zinc.800
  }
}

pub style input {
  w: full
  px: 3
  py: 2
  rounded: lg
  border
  border: zinc.300
  bg: transparent
  text: sm
  text: zinc.950
  focus {
    border: indigo.500
    outline: none
  }
  dark {
    border: zinc.800
    text: zinc.50
  }
}

pub style label {
  text: sm
  font: medium
  text: zinc.700
  dark {
    text: zinc.300
  }
}

pub style kbd {
  inline.flex
  items: center
  px: 1.5
  py: 0.5
  rounded: md
  border
  border: zinc.300
  bg: zinc.100
  text: xs
  font: mono
  text: zinc.700
  dark {
    border: zinc.700
    bg: zinc.800
    text: zinc.300
  }
}

pub style separator {
  w: full
  h: px
  bg: zinc.200
  dark {
    bg: zinc.800
  }
}

// --- Alert kind styles (private; Alert picks one by kind) ---

style alertInfo {
  bg: indigo.500/10
  border: indigo.500/20
  text: indigo.600
  dark {
    text: indigo.400
  }
}

style alertSuccess {
  bg: emerald.500/10
  border: emerald.500/20
  text: emerald.600
  dark {
    text: emerald.400
  }
}

style alertWarning {
  bg: amber.500/10
  border: amber.500/20
  text: amber.600
  dark {
    text: amber.400
  }
}

style alertError {
  bg: red.500/10
  border: red.500/20
  text: red.600
  dark {
    text: red.400
  }
}

// --- Components ---

pub view Card(title: String = "") {
  column(card, p: 6, gap: 3) {
    if title != "" {
      text title (text: lg, font: semibold)
    }
    slot
  }
}

pub enum AlertKind {
  Info
  Success
  Warning
  Error
}

pub view Alert(message: String, kind: AlertKind = AlertKind.Info) {
  match kind {
    AlertKind.Info => {
      row(alertInfo, items: center, gap: 3, p: 4, rounded: xl, border) {
        text "●" (text: xs)
        text message (text: sm)
      }
    }
    AlertKind.Success => {
      row(alertSuccess, items: center, gap: 3, p: 4, rounded: xl, border) {
        text "●" (text: xs)
        text message (text: sm)
      }
    }
    AlertKind.Warning => {
      row(alertWarning, items: center, gap: 3, p: 4, rounded: xl, border) {
        text "●" (text: xs)
        text message (text: sm)
      }
    }
    AlertKind.Error => {
      row(alertError, items: center, gap: 3, p: 4, rounded: xl, border) {
        text "●" (text: xs)
        text message (text: sm)
      }
    }
  }
}

pub model AccordionEntry {
  title: String
  body: String
}

pub view Accordion(items: [AccordionEntry]) {
  state openIdx = 0

  column(gap: 2) {
    for item, i in items by item.title {
      column(border, border: zinc.200, rounded: xl, bg: white, dark { border: zinc.800, bg: zinc.950 }) {
        row(items: center, gap: 2, p: 4) {
          button item.title (flex: 1, text: left, px: 0, py: 0, font: medium, text: sm, cursor: pointer) on click {
            openIdx = openIdx == i ? -1 : i
          }
          text openIdx == i ? "▾" : "▸" (text: zinc.400)
        }

        if openIdx == i {
          box(anim.fade, px: 4, pb: 4) {
            text item.body (text: sm, text: zinc.500, dark { text: zinc.400 })
          }
        }
      }
    }
  }
}

pub view Tabs(tabs: [String], active: String, onSelect: fn(String) -> Void) {
  column {
    row(role: "tablist", gap: 1, p: 1, rounded: xl, bg: zinc.100, dark { bg: zinc.800 }) {
      for tab in tabs by tab {
        button tab (
          role: "tab",
          flex: 1,
          px: 3, py: 1.5, rounded: lg, text: sm, font: medium, cursor: pointer,
          bg: tab == active ? white : transparent,
          text: tab == active ? zinc.950 : zinc.500,
          dark {
            bg: tab == active ? zinc.950 : transparent
            text: tab == active ? zinc.50 : zinc.400
          }
        ) on click {
          onSelect(tab)
        }
      }
    }

    box(mt: 4) {
      slot
    }
  }
}

pub view Modal(title: String, open: Bool, onClose: fn() -> Void) {
  state isOpen = open

  watch open {
    isOpen = open
  }

  watch isOpen {
    if !isOpen && open {
      onClose()
    }
  }

  dialog(
    bind: isOpen, w: full, max.w: lg, mx: auto, mt: 24, p: 6, rounded: 2xl,
    border, border: zinc.200, bg: white, text: zinc.950, shadow: 2xl,
    backdrop { bg: black/60 },
    dark { bg: zinc.950, text: zinc.50, border: zinc.800 }
  ) {
    column(gap: 4) {
      row(items: center, justify: between) {
        text title (text: lg, font: semibold)
        button "✕" (btnGhost, px: 2, py: 1, text: sm) on click {
          isOpen = false
        }
      }

      slot

      row(justify: end, gap: 2) {
        slot actions {
          button "Close" (btnOutline) on click {
            isOpen = false
          }
        }
      }
    }
  }
}

pub view Toast(message: String, onDismiss: fn() -> Void) {
  after 4s {
    onDismiss()
  }

  row(
    anim.toast, items: center, justify: between, gap: 3, w: full, max.w: md,
    p: 4, rounded: xl, border, border: zinc.800, bg: zinc.950, text: zinc.100, shadow: lg
  ) {
    text message (text: sm)
    button "Dismiss" (px: 2, py: 1, rounded: md, text: xs, font: medium, text: zinc.300, cursor: pointer, hover { bg: zinc.800, text: white }) on click {
      onDismiss()
    }
  }
}

pub view Skeleton {
  box(anim.skeleton, h: 4, w: full, rounded: md, bg: zinc.800)
}

pub view Dropdown(label: String, items: [String], onSelect: fn(String) -> Void) {
  state open = false

  box(relative) mount clickOutside(fn() {
    open = false
  }) {
    row(items: center, gap: 2) {
      button label (btn, btnOutline, w: 56) on click {
        open = !open
      }
      text open ? "▾" : "▸" (text: zinc.400)
    }

    if open {
      column(
        anim.dropdown, absolute, top: full, right: 0, z: 30, mt: 2, w: 56, p: 1,
        rounded: xl, border, border: zinc.200, bg: white, shadow: lg,
        dark { bg: zinc.950, border: zinc.800 }
      ) {
        for item in items by item {
          button item (w: full, justify: start, px: 3, py: 2, rounded: lg, text: sm, text: zinc.950, cursor: pointer, hover { bg: zinc.100 }, dark { text: zinc.50, hover { bg: zinc.800 } }) on click {
            onSelect(item)
            open = false
          }
        }
      }
    }
  }
}
