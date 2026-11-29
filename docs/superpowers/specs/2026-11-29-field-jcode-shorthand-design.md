# Field stable J# codes + shorthand memory

**Date:** 2026-11-29  
**Status:** Implemented in OwnerAI-Field  
**Repos:** OwnerAI-Field (draft engine), OwnerAITools (Retell SMS + voice skins)

## Goal

An engineer texts messy shorthand (`J1-2hrs installing 2 of 4 speakers`) and gets one readback, then SAVE. Job picks use stable per-engineer `J#` codes. Field remembers partial answers across turns. A small model fills gaps only when the fast parser cannot.

## Architecture

```
SMS → Retell (relay) → Field propose
  → load pending_slot
  → fast parse J-code / hours / note
  → merge into slot
  → optional model if still incomplete
  → readback SAVE?  OR  one clarify that echoes known facts
```

Retell never binds Zoho. Field owns codes, minutes, notes, and Zoho write on confirm.

## Codes

- Table `engineer_job_codes` (service-role only): `(engineer_id, code)` → `task_id`.
- Codes are assigned on list build, never reassigned to another task.
- Speak: `Your jobs: J1 {customer} — {task}. J2 …`
- Accept `J1`, `j1`, `J-1`, `job 1`. Bare `1` is a job only after Field asked which job.

## Pending slot

`interactions.pending_slot`: `{ code, minutes, note, asked }`.

- Merge replaces only the facts present in the new text.
- Clarify echoes what is already known.
- Clears on readback draft or `cancel` / `start over`.

## Model

Optional extract via AI Gateway / OpenAI when keyed. Rejects codes not on the engineer map and minutes outside 1–960. Never saves to Zoho.

## Success

`J1-2 hours installing 2 of the 4 speakers.` → one SAVE? readback with real task name. Follow-ups never re-ask a fact already stored.
