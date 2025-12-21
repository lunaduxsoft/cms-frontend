import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import SubmitButton from "@/components/ui/custom/submit-button";
import CancelButton from "@/components/ui/custom/cancel-button";
import DownloadButton from "@/components/ui/custom/download-button";
import { getRequest, postRequestWithBlob } from "@/utils/api-functions";
import DownloadCaseSkeleton from "@/components/ui/skeleton/DownloadCaseSkeleton";
import { SmallText } from "@/components/ui/custom/typography";
import { toastApi } from "@/components/toast/ToastProvider";
import { ExportType } from "@/data/enums/case-management.enums";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface Form {
  id: string;
  name: string;
}

interface StructuredFormType {
  typeName: string;
  forms: Form[];
}

interface DownloadProps {
  formData: any;
}

const DownloadCase: React.FC<DownloadProps> = ({ formData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [structuredForms, setStructuredForms] = useState<StructuredFormType[]>(
    []
  );
  const [selectedForms, setSelectedForms] = useState<Record<string, boolean>>(
    {}
  );
  const [includeInternal, setIncludeInternal] = useState(false);
  const [includeInvestigation, setIncludeInvestigation] = useState(true);
  const [includeInactive, setIncludeInactive] = useState(true);
  const [exportType, setExportType] = useState<ExportType>(ExportType.EXCEL);

  useEffect(() => {
    if (!isOpen) {
      setStructuredForms([]);
      setSelectedForms({});
      setIncludeInternal(false);
      setIncludeInvestigation(true);
      setIsLoading(false);
      return;
    }

    const fetchAndStructureForms = async () => {
      setIsLoading(true);
      const formTypeMappings = formData?.case_form_type_mapping || [];

      if (formTypeMappings.length === 0) {
        toastApi.info("No forms are mapped to this case.");
        setIsLoading(false);
        return;
      }

      try {
        const allFormPromises = formTypeMappings.map(async (mapping: any) => {
          const url = `/get-form-mapping/form-type-mapping/${mapping.id}/${mapping?.form_type?.id}`;
          const response = await getRequest(url);
          const caseFormMappings = response.data?.data || [];

          const forms: Form[] = caseFormMappings.map((formMapping: any) => ({
            id: formMapping.id,
            name: formMapping.form.name,
          }));

          const typeName = mapping.form_type.name;
          return { typeName, forms };
        });

        const results = await Promise.all(allFormPromises);
        const validForms = results.filter((r) => r.forms.length > 0);
        setStructuredForms(validForms);

        const initiallySelected: Record<string, boolean> = {};
        validForms.forEach((formType) => {
          formType.forms.forEach((form: any) => {
            initiallySelected[form.id] = true;
          });
        });
        setSelectedForms(initiallySelected);
      } catch (error) {
        console.error("Error fetching form options:", error);
        toastApi.error("An error occurred while loading form options.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAndStructureForms();
  }, [isOpen, formData]);

  const handleCheckboxChange = (formId: string, checked: boolean) => {
    setSelectedForms((prev) => ({
      ...prev,
      [formId]: checked,
    }));
  };

  const handleDownloadClick = async () => {
    const selectedIds = Object.keys(selectedForms).filter(
      (id) => selectedForms[id]
    );

    if (selectedIds.length === 0) {
      toastApi.warning("Please select at least one form to download.");
      return;
    }

    try {
      const payload = {
        formMappingIds: selectedIds,
        includeInternalFormField: includeInternal,
        includeInvestigation: includeInvestigation,
        includeInActiveFormFields: includeInactive,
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
      setIsOpen(false);
    } catch (error) {
      toastApi.error("Download failed. Please try again.");
    }
  };

  const isDownloadDisabled =
    isLoading || Object.values(selectedForms).every((v) => !v);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <DownloadButton />
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Download Case Data</DialogTitle>
        </DialogHeader>
        <div className="px-6 space-y-4 max-h-[60vh] overflow-y-auto ">
          <div className="space-y-2 mb-4">
            <Label className="mb-1 block">Export Type</Label>
            <Select
              value={exportType}
              onValueChange={(v) => setExportType(v as ExportType)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select export format" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value={ExportType.EXCEL}>Excel</SelectItem>
                <SelectItem value={ExportType.WORD}>Word</SelectItem>
                <SelectItem value={ExportType.PDF}>PDF</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-3 mb-4">
            <div className="flex gap-2 items-center justify-start">
              <Checkbox
                id="includeInvestigation"
                checked={includeInvestigation}
                onCheckedChange={(checked) =>
                  setIncludeInvestigation(Boolean(checked))
                }
              />
              <Label htmlFor="includeInvestigation" className="font-normal">
                Include Investigation Report
              </Label>
            </div>
            <div className="flex gap-2 items-center justify-start">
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
          </div>
          {isLoading ? (
            <DownloadCaseSkeleton />
          ) : structuredForms.length > 0 ? (
            structuredForms.map((formType) => {
              const allFormsInGroupSelected = formType.forms.every(
                (form) => selectedForms[form.id]
              );
              const someFormsInGroupSelected = formType.forms.some(
                (form) => selectedForms[form.id]
              );

              const handleSelectAllInGroup = (checked: boolean) => {
                const updatedSelection = { ...selectedForms };
                formType.forms.forEach((form) => {
                  updatedSelection[form.id] = checked;
                });
                setSelectedForms(updatedSelection);
              };

              return (
                <div key={formType.typeName} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <SmallText>{formType.typeName}</SmallText>
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`select-all-${formType.typeName}`}
                        checked={
                          allFormsInGroupSelected
                            ? true
                            : someFormsInGroupSelected
                            ? "indeterminate"
                            : false
                        }
                        onCheckedChange={(checked) =>
                          handleSelectAllInGroup(Boolean(checked))
                        }
                      />
                      <Label htmlFor={`select-all-${formType.typeName}`}>
                        Select All
                      </Label>
                    </div>
                  </div>
                  <div className="pl-2 space-y-2 pt-2">
                    {formType.forms.map((form) => (
                      <div
                        key={form.id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={form.id}
                          checked={Boolean(selectedForms[form.id])}
                          onCheckedChange={(checked) =>
                            handleCheckboxChange(form.id, Boolean(checked))
                          }
                        />
                        <Label htmlFor={form.id} className="font-normal">
                          {form.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex justify-center items-center h-24 text-muted-foreground">
              <p>No downloadable forms found for this case.</p>
            </div>
          )}
        </div>
        <DialogFooter className="flex-row !justify-between items-center">
          <div>
            <div className="flex gap-2 items-center justify-start">
              <Checkbox
                id="includeInternal"
                checked={includeInternal}
                onCheckedChange={(checked) =>
                  setIncludeInternal(Boolean(checked))
                }
              />
              <Label htmlFor="includeInternal" className="font-normal">
                Include Internal Form Fields
              </Label>
            </div>
          </div>
          <div className="space-x-2">
            <DialogClose asChild>
              <CancelButton type="button" variant="outline">
                Cancel
              </CancelButton>
            </DialogClose>
            <SubmitButton
              type="button"
              onClick={handleDownloadClick}
              disabled={isDownloadDisabled}
            >
              Download
            </SubmitButton>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DownloadCase;
