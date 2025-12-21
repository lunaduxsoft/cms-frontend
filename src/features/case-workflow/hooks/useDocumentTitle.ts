import { useEffect } from "react";

export const useDocumentTitle = (title: string, dependencies: any[] = []) => {
  useEffect(() => {
    const originalTitle = document.title;
    document.title = title;

    return () => {
      document.title = originalTitle;
    };
  }, dependencies);
};
