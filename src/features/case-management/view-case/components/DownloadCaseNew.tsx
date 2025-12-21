import { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { getRequest, postRequestWithBlob } from "@/utils/api-functions";
import DownloadCaseSkeleton from "@/components/ui/skeleton/DownloadCaseSkeleton";
import { ExtraSmallText, SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import { ExportType } from "@/data/enums/case-management.enums";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useLazyGetAllTemplatesQuery } from "@/store/workspace_settings/templates/templateGeneration";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface Form {
  id: string;
  name: string;
}

interface StructuredFormType {
  typeName: string;
  forms: Form[];
}

interface DownloadCaseNewProps {
  formData: any;
}

const DownloadCaseNew = forwardRef(
  ({ formData }: DownloadCaseNewProps, ref) => {
    const [isLoading, setIsLoading] = useState(false);
    const [structuredForms, setStructuredForms] = useState<
      StructuredFormType[]
    >([]);
    const [selectedForms, setSelectedForms] = useState<Record<string, boolean>>(
      {}
    );
    const [includeInternal, setIncludeInternal] = useState(false);
    const [includeInvestigation, setIncludeInvestigation] = useState(true);
    const [includeInactive, setIncludeInactive] = useState(true);
    const [exportType, setExportType] = useState<ExportType>(ExportType.EXCEL);
    const [attachInvestigationAnnexures, setAttachInvestigationAnnexures] =
      useState(false);
    const [downloadMode, setDownloadMode] = useState<"CASE" | "TEMPLATE">(
      "CASE"
    );
    const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
      null
    );

    const [fetchTemplates, { data: allTemplatesResponse }] =
      useLazyGetAllTemplatesQuery();
    const allTemplates = allTemplatesResponse?.data || [];
    useEffect(() => {
      fetchTemplates();
    }, []);

    useEffect(() => {
      const fetchForms = async () => {
        setIsLoading(true);
        try {
          const mappings = formData?.case_form_type_mapping || [];
          const promises = mappings.map(async (mapping: any) => {
            const url = `/get-form-mapping/form-type-mapping/${mapping.id}/${mapping.form_type.id}`;
            const response = await getRequest(url);
            const caseFormMappings = response.data?.data || [];

            const forms = caseFormMappings.map((m: any) => ({
              id: m.id,
              name: m.form.name,
            }));

            return { typeName: mapping.form_type.name, forms };
          });

          const results = await Promise.all(promises);
          const valid = results.filter((r) => r.forms.length > 0);

          setStructuredForms(valid);

          const initial: Record<string, boolean> = {};
          valid.forEach((ft) =>
            ft.forms.forEach((f: any) => (initial[f.id] = true))
          );
          setSelectedForms(initial);
        } catch {
          toastApi.error("Failed to load forms");
        } finally {
          setIsLoading(false);
        }
      };

      fetchForms();
    }, [formData]);

    useEffect(() => {
      if (!includeInvestigation) {
        setAttachInvestigationAnnexures(false);
      }
    }, [includeInvestigation]);

    const handleDownload = async () => {
      const selectedIds = Object.keys(selectedForms).filter(
        (id) => selectedForms[id]
      );

      try {
        const payload = {
          ...(selectedIds.length > 0 && { formMappingIds: selectedIds }),
          includeInternalFormField: includeInternal,
          includeInvestigation: includeInvestigation,
          includeInActiveFormFields: includeInactive,
          attachInvestigationAnnexures: attachInvestigationAnnexures,
          exportType,
        };

        const result = await postRequestWithBlob(
          `/case/download-fmr/${formData.case_id}`,
          payload
        );

        if (!result.success || !result.data) {
          toastApi.error(result.error || "Download failed.");
          return;
        }

        let fileName = `CASE_${formData.case_id}_FORMS.xlsx`;
        const disposition = result.contentDisposition;

        if (disposition && disposition.includes("filename=")) {
          const match = disposition.match(
            /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/
          );
          if (match && match[1]) {
            fileName = match[1].replace(/['"]/g, "");
          }
        }
        const url = window.URL.createObjectURL(result.data);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        toastApi.success("Download Successful!");
      } catch (error) {
        toastApi.error("Download failed. Please try again.");
      }
    };

    const handleTemplateDownload = async () => {
      if (!selectedTemplateId) {
        toastApi.error("Please select a template.");
        return;
      }

      try {
        const payload = {
          exportType,
          templateId: selectedTemplateId,
          caseId: formData.id,
        };

        const result = await postRequestWithBlob(
          `/case/export-template`,
          payload
        );

        if (!result.success || !result.data) {
          toastApi.error("Template download failed.");
          return;
        }

        let fileName = `TEMPLATE_${selectedTemplateId}.pdf`;
        const disposition = result.contentDisposition;

        if (disposition?.includes("filename=")) {
          const match = disposition.match(/filename[^;=\n]*=(".*?"|[^;\n]*)/);
          if (match?.[1]) fileName = match[1].replace(/['"]/g, "");
        }

        const url = window.URL.createObjectURL(result.data);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", fileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

        toastApi.success("Template Download Successful!");
      } catch (err) {
        toastApi.error("Template download failed.");
      }
    };

    useImperativeHandle(ref, () => ({
      triggerDownload: () => {
        if (downloadMode === "CASE") {
          return handleDownload();
        } else {
          return handleTemplateDownload();
        }
      },
    }));

    return (
      <div className="p-6 space-y-4 max-w-[60%] mx-auto">
        {isLoading ? (
          <DownloadCaseSkeleton />
        ) : (
          <>
            {allTemplates!.length > 0 && (
              <div className="space-y-3">
                <RadioGroup
                  value={downloadMode}
                  onValueChange={(val) => {
                    setDownloadMode(val as "CASE" | "TEMPLATE");
                    if (val === "CASE") {
                      setSelectedTemplateId(null);
                    }
                  }}
                  className="flex gap-6 mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="CASE" id="case-mode" />
                    <Label htmlFor="case-mode" className="mb-0">
                      Case Data
                    </Label>
                  </div>

                  {allTemplates?.length > 0 && (
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="TEMPLATE" id="template-mode" />
                      <Label htmlFor="template-mode" className="mb-0">
                        Template
                      </Label>
                    </div>
                  )}
                </RadioGroup>
              </div>
            )}
            <div className="space-y-3">
              <Label className="mb-1 block">Export Type</Label>
              <Select
                value={exportType}
                onValueChange={(v) => {
                  const newType = v as ExportType;
                  setExportType(newType);
                  if (newType !== ExportType.PDF) {
                    setAttachInvestigationAnnexures(false);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select export format" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value={ExportType.EXCEL}>Excel</SelectItem>
                  <SelectItem value={ExportType.WORD}>Word</SelectItem>
                  <SelectItem value={ExportType.PDF}>PDF </SelectItem>
                </SelectContent>
              </Select>
            </div>
            {downloadMode === "CASE" && (
              <div>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex gap-2">
                      <Checkbox
                        checked={includeInvestigation}
                        onCheckedChange={(v) =>
                          setIncludeInvestigation(Boolean(v))
                        }
                      />
                      <Label>Include Investigation Report</Label>
                    </div>
                    {includeInvestigation && (
                      <div className="ml-6 flex flex-col mt-0 pt-0 mb-2">
                        <div
                          className={
                            exportType !== ExportType.PDF
                              ? "flex gap-2 items-center opacity-50"
                              : "flex gap-2 items-center"
                          }
                        >
                          <Checkbox
                            checked={attachInvestigationAnnexures}
                            onCheckedChange={(v) => {
                              if (exportType !== ExportType.PDF) {
                                toastApi.info(
                                  "This feature only works in PDF."
                                );
                                return;
                              }
                              setAttachInvestigationAnnexures(Boolean(v));
                            }}
                            className={exportType !== ExportType.PDF ? "" : ""}
                          />

                          <Label
                            className={
                              exportType !== ExportType.PDF
                                ? "text-muted-foreground"
                                : ""
                            }
                          >
                            Attach Investigation Annexures
                          </Label>
                        </div>

                        <ExtraSmallText className="pl-6" variant="muted">
                          This will add PNG and JPEG file at the bottom of the
                          PDF Report.
                        </ExtraSmallText>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Checkbox
                        id="includeInActiveFormFields"
                        checked={includeInactive}
                        onCheckedChange={(checked) =>
                          setIncludeInactive(Boolean(checked))
                        }
                      />
                      <Label
                        htmlFor="includeInActiveFormFields"
                        className="font-normal"
                      >
                        Include Inactive Fields
                      </Label>
                    </div>
                    <div className="flex gap-2">
                      <Checkbox
                        checked={includeInternal}
                        onCheckedChange={(v) => setIncludeInternal(Boolean(v))}
                      />
                      <Label>Include Internal Fields</Label>
                    </div>
                  </div>
                </div>
                {structuredForms.map((formType) => (
                  <div
                    key={formType.typeName}
                    className="space-y-2 mb-3 border-t pt-2 mt-2"
                  >
                    <div className="flex justify-between items-center">
                      <SmallText>{formType.typeName}</SmallText>

                      {formType.forms.length > 1 && (
                        <div className="flex items-center gap-2">
                          <Checkbox
                            checked={formType.forms.every(
                              (f) => selectedForms[f.id]
                            )}
                            onCheckedChange={(checked) => {
                              const updated = { ...selectedForms };
                              formType.forms.forEach((f) => {
                                updated[f.id] = Boolean(checked);
                              });
                              setSelectedForms(updated);
                            }}
                          />
                          <Label className="mb-0">Select All</Label>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      {formType.forms.map((form) => (
                        <div key={form.id} className="flex items-center gap-2">
                          <Checkbox
                            checked={selectedForms[form.id]}
                            onCheckedChange={(checked) =>
                              setSelectedForms((prev) => ({
                                ...prev,
                                [form.id]: Boolean(checked),
                              }))
                            }
                          />
                          <Label className="mb-0">{form.name}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            {downloadMode === "TEMPLATE" && allTemplates?.length > 0 && (
              <div>
                <div className="space-y-2 mt-2">
                  {allTemplates.map((tmpl: any) => (
                    <div key={tmpl.id} className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedTemplateId === tmpl.id}
                        onCheckedChange={() => setSelectedTemplateId(tmpl.id)}
                      />
                      <Label className="mb-0">{tmpl.name}</Label>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  }
);

export default DownloadCaseNew;
