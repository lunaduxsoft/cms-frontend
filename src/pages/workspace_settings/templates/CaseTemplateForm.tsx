import React, { useState, useCallback, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toastApi } from "@/components/toast/ToastProvider";
import { Input } from "@/components/ui/input-sanitize";
import { Plus } from "lucide-react";
import FormModal from "@/components/forms/FormModal";
import VariablesModal from "@/features/template-generation/VariablesModal";
import EditorJs, {
  EditorJsHandle,
} from "@/components/ui/custom/richtext-editor";

import {
  useCreateTemplateMutation,
  useUpdateTemplateMutation,
  useLazyGetTemplateByIdQuery,
} from "@/store/workspace_settings/templates/templateGeneration";
import FieldLabel from "@/components/ui/custom/field-label";

export enum PlaceholderKey {
  CASE = "CASE",
  FORMFIELD = "FORMFIELD",
  ENTITY_HIERARCHY = "ENTITY_HIERARCHY",
}

const CaseTemplateForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [body, setBody] = useState<any>(null);
  const [_placeholders, setPlaceholders] = useState<any[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditFetching, setIsEditFetching] = useState(false);
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false);

  const variableMap = useRef<Map<string, { id: string; type: PlaceholderKey }>>(
    new Map()
  );
  const dataLoadedRef = useRef<string | null>(null);
  const editorRef = useRef<EditorJsHandle>(null);

  const [getTemplateById] = useLazyGetTemplateByIdQuery();
  const [createTemplate] = useCreateTemplateMutation();
  const [updateTemplate] = useUpdateTemplateMutation();

  useEffect(() => {
    const fetchData = async (templateId: string) => {
      try {
        setIsEditFetching(true);
        const res = await getTemplateById(templateId).unwrap();
        const api = res.data;
        variableMap.current.clear();
        api.placeholders?.forEach((p: any) => {
          const match = /\[\{([^}]+)\}\]/.exec(p.display_text);
          if (match?.[1]) {
            variableMap.current.set(match[1], {
              id: p.key,
              type: p.key_type || PlaceholderKey.FORMFIELD,
            });
          }
        });

        let parsedBody = api.template_body;
        if (typeof parsedBody === "string") {
          try {
            parsedBody = JSON.parse(parsedBody);
          } catch {
            parsedBody = { blocks: [] };
          }
        }

        setName(api.name ?? "");
        setDescription(api.description ?? "");
        setBody(parsedBody);
        setPlaceholders(api.placeholders ?? []);
      } catch (err) {
        toastApi.error("Failed to load details");
        navigate("/workspace-settings/templates/case-templates");
      } finally {
        setIsEditFetching(false);
      }
    };

    if (isEditMode && id && dataLoadedRef.current !== id) {
      dataLoadedRef.current = id;
      fetchData(id);
    }
  }, [id, isEditMode, getTemplateById, navigate]);

  const handleSave = async () => {
    if (!name || !body) {
      toastApi.error("Name & Body are required");
      return;
    }

    try {
      setIsSubmitting(true);
      const editorData = body || { blocks: [] };

      let extractedText = "";
      editorData.blocks?.forEach((block: any) => {
        if (block?.data?.text) extractedText += " " + block.data.text;
        if (block.type === "table")
          block.data?.content
            ?.flat()
            .forEach((c: string) => (extractedText += " " + c));
        if (block.type === "list")
          block.data?.items?.forEach((c: string) => (extractedText += " " + c));
      });

      const regex = /\[\{([^}]+)\}\]/g;
      const matches = [...extractedText.matchAll(regex)];
      const finalPH: any[] = [];
      const processed = new Set();

      matches.forEach((match) => {
        const raw = match[1].replace(/&nbsp;/g, " ").trim();

        if (!processed.has(raw)) {
          const mappedData = variableMap.current.get(raw);
          if (mappedData) {
            finalPH.push({
              key: mappedData.id,
              key_type: mappedData.type,
              display_text: `[{${raw}}]`,
            });
          } else {
            finalPH.push({
              key: raw,
              key_type: PlaceholderKey.CASE,
              display_text: `[{${raw}}]`,
            });
          }
          processed.add(raw);
        }
      });

      const payload = {
        name,
        description,
        template_body: JSON.stringify(editorData),
        placeholders: finalPH,
      };

      let res;
      if (isEditMode) {
        res = await updateTemplate({ id: id!, data: payload }).unwrap();
      } else {
        res = await createTemplate(payload).unwrap();
      }

      toastApi.success(res.message ?? "Saved successfully");
      navigate("/workspace-settings/templates/case-templates");
    } catch (err: any) {
      toastApi.error(err?.data?.message || err?.message || "Failed to save");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVariableInteraction = useCallback(
    (
      fieldId: string,
      variableName: string,
      type: PlaceholderKey,
      cacheOnly = false
    ) => {
      variableMap.current.set(variableName, { id: fieldId, type });
      if (!cacheOnly && editorRef.current) {
        editorRef.current.insertText(`[{${variableName}}]`);
      }
    },
    []
  );

  return (
    <>
      <FormModal
        title={isEditMode ? "Update Case Template" : "Add Case Template"}
        onClose={() => navigate("/workspace-settings/templates/case-templates")}
        onSave={handleSave}
        updateMode={isEditMode}
        sheetModal={false}
        isSubmitting={isSubmitting}
      >
        <div className="space-y-4">
          {isEditFetching ? (
            <div className="animate-pulse space-y-3">
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <FieldLabel showStar>Name</FieldLabel>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter name"
                  className="border rounded-md px-3 py-2 h-10"
                />
              </div>

              <div>
                <FieldLabel>Description</FieldLabel>
                <Input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter description"
                  className="border rounded-md px-3 py-2 h-10"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <FieldLabel showStar>Body</FieldLabel>
                  <button
                    type="button"
                    className="text-primary text-sm flex items-center gap-1"
                    onClick={() => setIsVariablesModalOpen(true)}
                  >
                    <Plus size={14} /> Add Variable
                  </button>
                </div>

                <EditorJs
                  ref={editorRef}
                  value={body}
                  onChange={(data) => setBody(data)}
                  placeholder="Write body..."
                />
              </div>
            </div>
          )}
        </div>
      </FormModal>

      <VariablesModal
        isOpen={isVariablesModalOpen}
        onClose={() => setIsVariablesModalOpen(false)}
        onInsertVariable={handleVariableInteraction}
      />
    </>
  );
};

export default CaseTemplateForm;
