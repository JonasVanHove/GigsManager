import { describe, expect, it } from "vitest";
import { matchesKeyboardShortcut } from "@/lib/keyboard-shortcuts";

function keyEvent(
  key: string,
  overrides: Partial<{
    metaKey: boolean;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
  }> = {}
) {
  return {
    key,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    ...overrides,
  };
}

describe("matchesKeyboardShortcut", () => {
  it("matches the requested key only when no extra modifiers are pressed", () => {
    expect(matchesKeyboardShortcut(keyEvent("n"), ["n"], false)).toBe(true);
    expect(matchesKeyboardShortcut(keyEvent("n", { ctrlKey: true }), ["n"], false)).toBe(false);
    expect(matchesKeyboardShortcut(keyEvent("N", { shiftKey: true }), ["n"], false)).toBe(false);
  });

  it("maps Cmd to Meta on Apple platforms and Ctrl elsewhere", () => {
    expect(matchesKeyboardShortcut(keyEvent("e", { metaKey: true }), ["Cmd", "e"], true)).toBe(true);
    expect(matchesKeyboardShortcut(keyEvent("e", { ctrlKey: true }), ["Cmd", "e"], false)).toBe(true);
    expect(matchesKeyboardShortcut(keyEvent("e", { metaKey: true }), ["Cmd", "e"], false)).toBe(false);
  });

  it("requires every declared modifier", () => {
    expect(
      matchesKeyboardShortcut(keyEvent("k", { ctrlKey: true, shiftKey: true }), ["Ctrl", "Shift", "k"], false)
    ).toBe(true);
    expect(matchesKeyboardShortcut(keyEvent("k", { ctrlKey: true }), ["Ctrl", "Shift", "k"], false)).toBe(false);
  });
});
