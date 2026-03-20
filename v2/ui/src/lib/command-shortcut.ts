export function isApplePlatform(platform: string) {
  return /(Mac|iPhone|iPad|iPod)/i.test(platform);
}

export function resolveCommandSearchShortcutLabel(platform: string) {
  return isApplePlatform(platform) ? "⌘K" : "Ctrl K";
}

export function buildCommandSearchEventInit(platform: string) {
  const apple = isApplePlatform(platform);
  return {
    key: "k",
    metaKey: apple,
    ctrlKey: !apple,
  };
}
