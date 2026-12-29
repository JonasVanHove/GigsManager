import { describe, expect, it, vi } from "vitest";
import { createModalScrollLockManager } from "@/lib/modal-scroll-lock";

function createLockTargets() {
  const classes = new Set<string>();
  const documentRef = {
    body: {
      style: { overflow: "auto" },
      classList: {
        add: (name: string) => classes.add(name),
        remove: (name: string) => classes.delete(name),
      },
    },
    documentElement: { style: { overflow: "scroll" } },
  };
  const windowRef = { scrollY: 240, scrollTo: vi.fn() };
  return { documentRef, windowRef, classes };
}

describe("createModalScrollLockManager", () => {
  it("keeps background scrolling locked until the last modal closes", () => {
    const acquire = createModalScrollLockManager();
    const { documentRef, windowRef, classes } = createLockTargets();
    const releaseFirst = acquire(documentRef, windowRef);
    const releaseSecond = acquire(documentRef, windowRef);

    releaseFirst();
    expect(documentRef.body.style.overflow).toBe("hidden");
    expect(documentRef.documentElement.style.overflow).toBe("hidden");
    expect(classes.has("modal-open")).toBe(true);
    expect(windowRef.scrollTo).not.toHaveBeenCalled();

    releaseSecond();
    expect(documentRef.body.style.overflow).toBe("auto");
    expect(documentRef.documentElement.style.overflow).toBe("scroll");
    expect(classes.has("modal-open")).toBe(false);
    expect(windowRef.scrollTo).toHaveBeenCalledWith(0, 240);
  });

  it("makes releasing a lock idempotent", () => {
    const acquire = createModalScrollLockManager();
    const { documentRef, windowRef } = createLockTargets();
    const release = acquire(documentRef, windowRef);

    release();
    release();

    expect(windowRef.scrollTo).toHaveBeenCalledTimes(1);
  });
});
