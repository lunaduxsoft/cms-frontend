import { useEffect } from "react";

/*
 * Global listener that blocks the browser context menu inside any element marked with `data-sensitive`.
 */
const SensitiveContextMenuGuard = () => {
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const sensitiveRoot = target.closest("[data-sensitive]");
      if (sensitiveRoot) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    // Capture phase to intercept before other handlers
    document.addEventListener("contextmenu", handler, { capture: true });
    return () => {
      document.removeEventListener("contextmenu", handler, { capture: true } as any);
    };
  }, []);

  return null;
};

export default SensitiveContextMenuGuard;


