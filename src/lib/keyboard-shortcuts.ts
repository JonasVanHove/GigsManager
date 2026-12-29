const MODIFIER_KEYS = new Set(["Cmd", "Ctrl", "Alt", "Shift"]);

export interface ShortcutKeyEvent {
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}

export function matchesKeyboardShortcut(
  event: ShortcutKeyEvent,
  keys: readonly string[],
  isApplePlatform: boolean
): boolean {
  const key = keys.find((candidate) => !MODIFIER_KEYS.has(candidate));
  if (!key) return false;

  const wantsCmd = keys.includes("Cmd");
  const wantsCtrl = keys.includes("Ctrl") || (wantsCmd && !isApplePlatform);
  const wantsMeta = wantsCmd && isApplePlatform;

  return (
    event.key.toLowerCase() === key.toLowerCase() &&
    event.metaKey === wantsMeta &&
    event.ctrlKey === wantsCtrl &&
    event.altKey === keys.includes("Alt") &&
    event.shiftKey === keys.includes("Shift")
  );
}

export function isEditableKeyboardTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;

  return Boolean(
    target.closest(
      'input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"])'
    )
  );
}
