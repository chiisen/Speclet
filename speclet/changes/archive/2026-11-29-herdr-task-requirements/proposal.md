---
display_title:
  en: "Show requirements in task details"
  zh-TW: "任務明細顯示需求"
---
# Change: herdr-task-requirements

## Why

## What Changes
# Change: herdr-task-requirements

## Why

Issue #17 asks the task details popup to expose the active change's requirement text so the card and its specification can be reviewed together.

## What Changes

- Read every `spec.md` in the active change's `specs/<capability>/` directory on the same machine as the current Herdr project.
- Parse requirement headings outside code fences and show capability, delta type, title, and body including scenarios beside the task checklist.
- Show an empty-state message when no requirement exists and an error when a specification file cannot be read or parsed.
