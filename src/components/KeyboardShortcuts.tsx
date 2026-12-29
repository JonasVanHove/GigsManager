"use client";

import { useCallback } from "react";
import { useModalLock } from "@/hooks/useModalLock";

interface Shortcut {
  keys: string[];
  description: string;
}

interface KeyboardShortcutsProps {
  shortcuts: Shortcut[];
  onExpandAll?: () => void;
  onCollapseAll?: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export default function KeyboardShortcuts({
  shortcuts,
  onExpandAll,
  onCollapseAll,
  isOpen = false,
  onClose,
}: KeyboardShortcutsProps) {
  const handleCloseHelp = useCallback(() => onClose?.(), [onClose]);

  const { handleBackdropClick, handleTouchStart, handleTouchEnd } = useModalLock({
    isOpen,
    onClose: handleCloseHelp,
  });
  const isApplePlatform =
    typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.platform);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-title"
      className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-black/50 backdrop-blur-md sm:items-center sm:px-4 sm:py-10 modal-backdrop-enter"
      onClick={handleBackdropClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="modal-sheet-mobile w-full max-w-2xl rounded-t-2xl bg-white dark:bg-slate-900 shadow-2xl sm:rounded-2xl modal-content-enter">
        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
          <h2
            id="keyboard-shortcuts-title"
            className="text-2xl font-bold text-slate-900 dark:text-white"
          >
            Keyboard Shortcuts
          </h2>
          <button
            onClick={handleCloseHelp}
            title="Close (Esc)"
            aria-label="Close"
            className="touch-target inline-flex h-11 w-11 items-center justify-center rounded-lg p-1 text-slate-500 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6 max-h-96 overflow-y-auto">
          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
              Navigation
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-300">Show help</span>
                <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  ?
                </kbd>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-700 dark:text-slate-300">Close</span>
                <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  Esc
                </kbd>
              </div>
            </div>
          </div>

          {/* Card Controls */}
          {(onExpandAll || onCollapseAll) && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                Card Controls
              </h3>
              <div className="space-y-2">
                {onExpandAll && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">Expand all</span>
                    <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      E
                    </kbd>
                  </div>
                )}
                {onCollapseAll && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">Collapse all</span>
                    <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      C
                    </kbd>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Custom Shortcuts */}
          {shortcuts.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                Actions
              </h3>
              <div className="space-y-2">
                {shortcuts.map((shortcut, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{shortcut.description}</span>
                    <div className="flex gap-1">
                      {shortcut.keys.map((key, i) => (
                        <div key={`${idx}-${i}`}>
                          <kbd className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-xs font-mono text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                            {key === "Cmd"
                              ? isApplePlatform
                                ? "⌘"
                                : "Ctrl"
                              : key.toUpperCase()}
                          </kbd>
                          {i < shortcut.keys.length - 1 && (
                            <span className="text-slate-500 ml-1">+</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-900/20 p-3">
            <p className="text-xs text-blue-800 dark:text-blue-200">
              💡 <strong>Tip:</strong> Shortcuts pause while you type or another dialog is open.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-200 dark:border-slate-700 px-6 py-4 flex justify-end">
          <button
            onClick={handleCloseHelp}
            className="touch-target inline-flex min-h-[44px] items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Close (Esc)
          </button>
        </div>
      </div>
    </div>
  );
}
