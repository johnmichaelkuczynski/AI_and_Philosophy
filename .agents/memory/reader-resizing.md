---
name: Reader resizing verification
description: Lessons from repeated reader input resizing failures.
---
For changes to reader resizing, verify actual pointer dragging both smaller and larger, then type again and check that dimensions persist and Send remains reachable.

**Why:** Earlier changes passed builds and static screenshots while the user still could not resize the input. A visible resize grip or CSS declaration did not establish usable behavior within the nested scrolling layout.

**How to apply:** Use a focused browser interaction check when modifying these resize paths. Keep resizing directly on edges or corners; the user explicitly rejected sliders, separate size menus, and persistent instruction bars as unnecessary complexity.