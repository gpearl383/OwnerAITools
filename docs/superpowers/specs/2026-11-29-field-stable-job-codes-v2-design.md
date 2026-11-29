# Field stable job codes (v2) — parked leftovers

**Date:** 2026-11-29  
**Status:** Core SMS `J1`/`J2` codes + pending-slot memory are implemented in OwnerAI-Field (2026-11-29). This file keeps only the deferred leftovers.  
**Depends on:** [2026-11-29-field-dual-channel-time-entry-design.md](./2026-11-29-field-dual-channel-time-entry-design.md)

## Implemented

Per-engineer stable `J#` codes, pending-slot merge across SMS turns, fast parse for `J1-2hrs …`, and optional model fill for messy shorthand.

## Keep from this idea

- Per-engineer stable shortcuts (`J1`, `J2`, …) that point at a Zoho `task_id`, not list position.
- Same draft for SMS and voice: customer/task · minutes · work note.
- SMS prefers codes; voice prefers task/customer names.
- Readback always speaks real project/task names and the work note — never “job one” alone.
- If duration + task are known but the note is empty → ask only “What did you work on?”
- If install can save and travel cannot → say that explicitly.
- Go-live test: two engineers text `J1 1h …` with different `J1` mappings; reorder one list and replay an old message; each hour must still land on the correct Zoho task with the note intact.

## Do not bring back in v1

- Bare `1` / `1 1 hour` as the primary SMS grammar without a server-owned question state machine.
- List-position numbers as durable codes.

## Deferred parsing

- `J1 1h including 30m travel` as net split (30 work + 30 travel).
- State-scoped bare `1` after “Which job?” / “How long?” / post-readback (never SAVE).
