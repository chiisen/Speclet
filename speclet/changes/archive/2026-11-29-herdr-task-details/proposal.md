---
display_title:
  en: "Read-only task details"
  zh-TW: "唯讀任務明細"
---
# Change: herdr-task-details

## Why

## What Changes
# Change: herdr-task-details

## Why

Issue #16 needs the status pane to reveal the read-only task checklist for an active change.

## What Changes

- Clicking a change card opens a Herdr popup with task IDs, completion state, and text from that change's `tasks.md` on the same machine and project.
- Missing files, malformed task lines, and read failures are shown in the popup without changing the status summary.
- The popup never edits task files or runs `speclet task done`.
