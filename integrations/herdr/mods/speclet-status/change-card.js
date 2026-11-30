export function displayTitle(proposal, locale, fallback) {
  if (typeof proposal !== "string") return fallback;
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(proposal)?.[1];
  if (!frontmatter) return fallback;

  const language = locale === "zh-TW" ? "zh-TW" : locale === "en" ? "en" : null;
  if (!language) return fallback;
  const block = /^display_title:[ \t]*\r?\n((?:[ \t]+[^\r\n]*(?:\r?\n|$))*)/m.exec(frontmatter)?.[1];
  const line = block?.split(/\r?\n/).find((entry) =>
    new RegExp(`^[ \\t]+${language.replace("-", "\\-")}:[ \\t]*`).test(entry),
  );
  if (!line) return fallback;

  const value = line.replace(new RegExp(`^[ \\t]+${language.replace("-", "\\-")}:[ \\t]*`), "").trim();
  let title = value;
  if (value.startsWith('"')) {
    try {
      title = JSON.parse(value);
    } catch {
      return fallback;
    }
  } else if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) return fallback;
    title = value.slice(1, -1).replace(/''/g, "'");
  } else {
    title = value.split(/\s+#/, 1)[0].trim();
  }
  return typeof title === "string" && title.trim() ? title.trim() : fallback;
}

export function changeIconAsset() {
  return "mods/speclet-status/assets/change-card.svg";
}
