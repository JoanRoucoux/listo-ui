# Changelog

## Unreleased

- `UiSwipeRow` uncovers one or two actions when a list row is swiped to the left, held under a finger, or from its "more" button with a mouse (`peek()` shows them for a moment), and `UiCode` shows a recovery code.
- `UiToast` takes an action button (`actionLabel`, `action`), for example to undo a removal.
- `UiSheet` keeps Tab inside the panel and gives focus back to its opener.
- `--page-top` and the new `--safe-bottom` follow the iPhone safe areas, in sheets and action bars too.
- `UiIcon` gains `more`, `share`, `plus-square` and `cloud-off`.
- `UiSheet` is at most one `--column` wide (plus its gutters), centred and never taller than its container, and only its body scrolls, so that nothing covers a row or the focus: the title and the close button stay above it and the actions below.
- A floating `UiToast` is at most one `--column` wide and centred.
- `UiTag` takes `wrap`, to let a long text wrap inside its parent.
- `UiButton` gains the `danger` variant (red fill, tokens `--danger` and `--danger-ink`), to sign out or to delete for good.
- `--column` (448px) is the width of the reading column on large screens.
- `UiTabBar` takes `scroller`: below 64rem it shrinks into a round button of the current tab while that element scrolls down. The glass now sits on an inner element of the `nav`, and the tabs follow the columns of the `nav` through a subgrid.
- `UiTabBar` has four equal columns instead of three, and `UiIcon` gains `tag` and `tag-filled`, for the Articles section.
- `UiSortHandle` puts the rows of a list in order: drag its grip, tap it for two arrows, or use the up and down keys.
- `UiStepper` takes `decrementIcon`, to show that the next step removes.
- Motion: `UiTabBar` folds towards its current tab, `UiSheet` slides in and out behind a fading scrim, and a floating `UiToast` leaves by the top. The page is usable as soon as one of them closes: what still moves is inert. New tokens `--dur-medium`, `--dur-long`, `--ease-drawer` and `--ease-move`, new `sheet-in` and `fade-in` styles, and `motion` exports `playMotion` and `sendOff`, which play nothing under reduced motion.
