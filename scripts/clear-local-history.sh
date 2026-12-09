#!/usr/bin/env bash
set -euo pipefail

if [[ $# -gt 1 || ( $# -eq 1 && $1 != --apply ) ]]; then
    printf '用法：bash %s [--apply]\n' "$0" >&2
    exit 2
fi

repo_root=$(cd -P -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd -P)
archive="$repo_root/speclet/changes/archive"
drafts="$repo_root/docs/superpowers"

for directory in "$repo_root/speclet" "$repo_root/speclet/changes" "$archive" "$repo_root/docs" "$drafts"; do
    if [[ -L "$directory" || ( -e "$directory" && ! -d "$directory" ) ]]; then
        printf '清理路徑不是一般目錄：%s\n' "$directory" >&2
        exit 1
    fi
done

shopt -s dotglob nullglob
found=false
for path in "$archive"/* "$drafts"/*; do
    name=${path##*/}
    if [[ "$name" == .gitkeep || -L "$path" ]]; then
        continue
    fi
    if [[ ${path%/*} == "$archive" && ( ! -d "$path" || ! "$name" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}-.+$ ) ]]; then
        continue
    fi
    found=true
    if [[ ${1:-} == --apply ]]; then
        rm -rf -- "$path"
        printf '已清理 %s\n' "$path"
    else
        printf '預計清理 %s\n' "$path"
    fi
done

if [[ "$found" == false ]]; then
    printf '沒有符合條件的封存或草稿。\n'
fi
