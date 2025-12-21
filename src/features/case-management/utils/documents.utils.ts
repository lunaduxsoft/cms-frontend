import { toastApi } from "@/components/toast/ToastProvider";

const allowedExtensions = [
  ".txt",
  ".csv",
  ".png",
  ".jpeg",
  ".jpg",
  ".svg",
  ".gif",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".pdf",
  ".eml",
  ".msg",
  ".zip",
];

export const validateFiles = (files: File[]): File[] => {
  const validFiles: File[] = [];
  const invalidFileNames: string[] = [];

  files.forEach((file) => {
    const lowerName = file.name.toLowerCase();
    const isValid = allowedExtensions.some((ext) => lowerName.endsWith(ext));

    if (isValid) {
      validFiles.push(file);
    } else {
      invalidFileNames.push(file.name);
    }
  });

  if (invalidFileNames.length > 0) {
    toastApi.error(
      `Please upload only supported file types (PDF, Word, Excel, Image, EML, MSG, ZIP).`
    );
  }

  return validFiles;
};
