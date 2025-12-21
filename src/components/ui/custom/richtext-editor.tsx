import { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import EditorJS, { OutputData } from "@editorjs/editorjs";
// @ts-ignore
import Header from "@editorjs/header";
// @ts-ignore
import List from "@editorjs/list";
// @ts-ignore
import LinkTool from "@editorjs/link";
// @ts-ignore
import ImageTool from "@editorjs/image";
// @ts-ignore
import Table from "@editorjs/table";
// @ts-ignore
import ParagraphWithAlignment from "editorjs-paragraph-with-alignment";

export interface EditorJsHandle {
  insertText: (text: string) => void;
}

interface EditorJsProps {
  value?: OutputData;
  onChange?: (value: OutputData) => void;
  placeholder?: string;
  disabled?: boolean;
}

const EditorJs = forwardRef<EditorJsHandle, EditorJsProps>(
  ({ value, onChange, placeholder = "Start typing...", disabled }, ref) => {
    const editorRef = useRef<EditorJS | null>(null);
    const holderRef = useRef<HTMLDivElement | null>(null);

    useImperativeHandle(ref, () => ({
      insertText: (text: string) => {
        if (!editorRef.current) return;
        const currentBlockIndex =
          editorRef.current.blocks.getCurrentBlockIndex();
        const block =
          editorRef.current.blocks.getBlockByIndex(currentBlockIndex);
        const editableElement = block?.holder.querySelector(
          '[contenteditable="true"]'
        );

        if (editableElement) {
          editableElement.innerHTML += ` ${text} `;
          editorRef.current.save().then((output) => {
            onChange?.(output);
          });
        }
      },
    }));

    useEffect(() => {
      if (!holderRef.current) return;

      if (!editorRef.current) {
        const editor = new EditorJS({
          holder: holderRef.current,
          readOnly: disabled,
          placeholder,
          tools: {
            header: Header,
            paragraph: {
              class: ParagraphWithAlignment,
              inlineToolbar: true,
              config: {
                preserveBlank: true,
              },
            },
            list: {
              class: List,
              inlineToolbar: true,
            },
            link: LinkTool,
            image: {
              class: ImageTool,
              config: {
                uploader: {
                  uploadByFile(file: File) {
                    return new Promise((resolve) => {
                      const reader = new FileReader();
                      reader.onload = () => {
                        resolve({
                          success: 1,
                          file: {
                            url: reader.result as string,
                          },
                        });
                      };
                      reader.readAsDataURL(file);
                    });
                  },
                },
              },
            },
            table: {
              class: Table as any,
              inlineToolbar: true,
              config: {
                rows: 2,
                cols: 3,
              },
            },
          },
          data:
            value && typeof value === "object" && "blocks" in value
              ? value
              : undefined,
          async onChange(api, _event) {
            const output = await api.saver.save();
            onChange?.(output);
          },
        });

        editorRef.current = editor;
      }

      return () => {
        const instance = editorRef.current as any;
        if (instance && typeof instance.destroy === "function") {
          instance.destroy();
        }
        editorRef.current = null;
      };
    }, []);

    return (
      <div
        ref={holderRef}
        className="border rounded-lg p-4 min-h-[200px] prose prose-sm max-w-none"
      />
    );
  }
);

EditorJs.displayName = "EditorJs";
export default EditorJs;
