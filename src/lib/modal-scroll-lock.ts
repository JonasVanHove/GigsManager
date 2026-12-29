interface ModalLockDocument {
  body: {
    style: { overflow: string };
    classList: Pick<DOMTokenList, "add" | "remove">;
  };
  documentElement: {
    style: { overflow: string };
  };
}

interface ModalLockWindow {
  scrollY: number;
  scrollTo: (x: number, y: number) => void;
}

export function createModalScrollLockManager() {
  let lockCount = 0;
  let originalState: {
    bodyOverflow: string;
    documentOverflow: string;
    scrollY: number;
  } | null = null;

  return (documentRef: ModalLockDocument, windowRef: ModalLockWindow) => {
    if (lockCount === 0) {
      originalState = {
        bodyOverflow: documentRef.body.style.overflow,
        documentOverflow: documentRef.documentElement.style.overflow,
        scrollY: windowRef.scrollY,
      };
    }

    lockCount += 1;
    documentRef.body.style.overflow = "hidden";
    documentRef.documentElement.style.overflow = "hidden";
    documentRef.body.classList.add("modal-open");

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      lockCount -= 1;

      if (lockCount > 0 || !originalState) return;

      const stateToRestore = originalState;
      originalState = null;
      documentRef.body.style.overflow = stateToRestore.bodyOverflow;
      documentRef.documentElement.style.overflow = stateToRestore.documentOverflow;
      documentRef.body.classList.remove("modal-open");
      windowRef.scrollTo(0, stateToRestore.scrollY);
    };
  };
}
