export function closeLegacyOverlay(properties, closeOverlay) {
  const id = properties?.overlay;
  if (typeof id !== "string" || id.length === 0) return false;
  closeOverlay(id);
  return true;
}
