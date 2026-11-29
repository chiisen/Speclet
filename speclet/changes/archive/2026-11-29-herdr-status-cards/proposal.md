---
display_title:
  en: "Herdr task progress cards"
  zh-TW: "Herdr 任務進度卡片"
---
# Change: herdr-status-cards

## Why

Issue #15 requests an at-a-glance view of each active Speclet change's task completion.

## What Changes

- Render each active change as a card with its name, `done/total`, and a progress bar.
- Color only the bar with Herdr's `muted`, `working`, and `done` theme tokens; keep the card and name on their normal surfaces.
- Show `0/0` without calculating a ratio when a change has no tasks.
