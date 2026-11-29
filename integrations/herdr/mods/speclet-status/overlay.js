export function closeLegacyOverlay(properties, closeOverlay) {
  const id = properties?.overlay;
  if (typeof id !== "string" || id.length === 0) return false;
  closeOverlay(id);
  return true;
}

export function taskDetailsOverlaySpec({ cwd, on, changeName }) {
  return {
    mod: "speclet-status",
    kind: "window",
    width: 520,
    height: 600,
    at: "pointer",
    props: { view: "tasks", cwd, on, changeName },
  };
}
