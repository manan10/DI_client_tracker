import { useState, useEffect } from "react";

/**
 * Locks body scroll while open and tracks window.visualViewport
 * so mobile bottom-sheet modals resize cleanly above the virtual keyboard.
 */
export const useVisualViewportModal = (isActive = true) => {
  const [viewportBox, setViewportBox] = useState(() => ({
    height:
      typeof window !== "undefined"
        ? window.visualViewport?.height || window.innerHeight
        : null,
    offsetTop:
      typeof window !== "undefined"
        ? window.visualViewport?.offsetTop || 0
        : 0,
  }));

  useEffect(() => {
    if (!isActive) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const vv = window.visualViewport;
    if (!vv) {
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    const syncViewport = () => {
      setViewportBox({
        height: vv.height,
        offsetTop: vv.offsetTop,
      });
    };

    syncViewport();
    vv.addEventListener("resize", syncViewport);
    vv.addEventListener("scroll", syncViewport);

    return () => {
      document.body.style.overflow = prevOverflow;
      vv.removeEventListener("resize", syncViewport);
      vv.removeEventListener("scroll", syncViewport);
    };
  }, [isActive]);

  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth < 640;

  const containerStyle =
    isMobileViewport && viewportBox.height
      ? {
          height: `${viewportBox.height}px`,
          top: `${viewportBox.offsetTop}px`,
          bottom: "auto",
        }
      : undefined;

  const sheetStyle =
    isMobileViewport && viewportBox.height
      ? { maxHeight: `${Math.max(viewportBox.height - 16, 260)}px` }
      : undefined;

  return { containerStyle, sheetStyle };
};
