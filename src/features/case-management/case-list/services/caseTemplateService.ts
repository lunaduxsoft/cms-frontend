import { postRequestWithBlob } from "@/utils/api-functions";

export const caseTemplateService = {
  async download(productTypeId: string) {
    const result = await postRequestWithBlob(
      `/case-bulk-upload/generate-template`,
      { product_type_id: productTypeId }
    );

    if (!(result.data instanceof Blob)) {
      throw new Error("Invalid file format");
    }

    const filename =
      result.contentDisposition?.match(/filename="?([^"]+)"?/)?.[1] ??
      "Case_Upload_Template.xlsx";

    const url = URL.createObjectURL(result.data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
