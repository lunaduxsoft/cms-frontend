import { useEffect, useCallback, RefObject } from "react";

/**
 * @param refs
 * @param callback
 */

export const useClickOutside = (
  refs: RefObject<HTMLElement>[],
  callback: () => void
) => {
  const handleClickOutside = useCallback(
    (event: MouseEvent) => {
      const isOutside = refs.every((ref) => {
        return ref.current && !ref.current.contains(event.target as Node);
      });

      if (isOutside) {
        callback();
      }
    },
    [refs, callback]
  );

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);
};
