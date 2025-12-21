import { toastApi } from "@/components/toast/ToastProvider";
import { getRequestWithBlob } from "./api-functions";

const extractFilename = (contentDisposition?: string | null) => {
  if (!contentDisposition) return null;

  const filenameMatch = contentDisposition.match(
    /filename\*?=(?:UTF-8'')?([^;]+)/i
  );
  if (!filenameMatch) return null;

  try {
    return decodeURIComponent(filenameMatch[1]).replace(/"/g, "").trim();
  } catch {
    return filenameMatch[1].replace(/"/g, "").trim();
  }
};

export const handleDocumentDownload = async (
  key: string,
  filename: string | undefined,
  mimetype: string
) => {
  try {
    const downloadUrl = `/document/download?key=${key}`;

    let response;
    try {
      response = await getRequestWithBlob(downloadUrl, {
        responseType: "blob",
      });
    } catch (err) {
      toastApi.error("Failed to fetch file.");
      return;
    }

    if (!response?.success || !(response.data instanceof Blob)) {
      toastApi.error("Failed to download file. Unexpected response format.");
      return;
    }

    // Resolve filename (safe)
    let finalFilename = "download";

    try {
      const filenameFromBE = extractFilename(response.contentDisposition);
      const safeFallback = filename?.trim() || "download";
      finalFilename = filenameFromBE || safeFallback;

      // ensure extension
      if (!finalFilename.includes(".")) {
        const ext = mimetype?.split("/")[1] || "dat";
        finalFilename = `${finalFilename}.${ext}`;
      }
    } catch (err) {
      // fallback on filename failure
      const ext = mimetype?.split("/")[1] || "dat";
      finalFilename = `download.${ext}`;
    }

    // Create Blob URL (safe)
    let url: string;
    try {
      const blob = new Blob([response.data], { type: mimetype });
      url = window.URL.createObjectURL(blob);
    } catch (err) {
      toastApi.error("Error preparing file for download.");
      return;
    }

    // Trigger browser download (safe)
    try {
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", finalFilename);
      document.body.appendChild(link);

      link.click();

      toastApi.success("File downloaded successfully.");

      link.remove();
    } catch (err) {
      toastApi.error("Unable to trigger file download.");
    } finally {
      window.URL.revokeObjectURL(url);
    }
  } catch (err) {
    // final catch as a last line of defense
    toastApi.error("Failed to download file.");
  }
};
