import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import TextStyle from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import { Button } from "../button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Code,
  Link as LinkIcon,
  Image as ImageIcon,
  Undo,
  Redo,
  Plus,
  ChevronDown,
  Pilcrow,
  Heading1,
  Heading2,
  Heading4,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Paragraph } from "./typography";
import { Input } from "../input";
import Heading from "@tiptap/extension-heading";
import ParagraphExtension from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Document from "@tiptap/extension-document";

interface PlaceholderDef {
  key: string;
  label: string;
  description: string;
  example: string;
}

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  placeholders?: PlaceholderDef[];
  onPlaceholderInsert?: (placeholder: string) => void;
  className?: string;
  disabled?: boolean;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = "Start typing...",
  placeholders = [],
  onPlaceholderInsert,
  className,
  disabled = false,
}) => {
  const [internalValue, setInternalValue] = useState<string>(value ?? "");
  const [localPlaceholders, setLocalPlaceholders] =
    useState<PlaceholderDef[]>(placeholders);
  const [showPlaceholderMenu, setShowPlaceholderMenu] =
    useState<boolean>(false);
  const [showAddPlaceholder, setShowAddPlaceholder] = useState<boolean>(false);
  const [newPlaceholder, setNewPlaceholder] = useState<
    Omit<PlaceholderDef, "description" | "example">
  >({ key: "", label: "" });
  const [modal, setModal] = useState<{
    type: "link" | "image";
    open: boolean;
  } | null>(null);
  const [modalInput, setModalInput] = useState<string>("");
  const lastSelection = React.useRef<{ from: number; to: number } | null>(null);

  useEffect(() => {
    setLocalPlaceholders(placeholders);
  }, [placeholders]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        document: false,
        paragraph: false,
        heading: false,
        text: false,
      }),
      Document,
      Text,
      ParagraphExtension,
      Heading.configure({
        levels: [1, 2, 3, 4],
      }),
      Placeholder.configure({
        placeholder,
      }),
      Link.configure({
        openOnClick: false,
      }),
      Image,
      TextStyle,
      Color,
    ],
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none min-h-[200px] p-4 focus:outline-none",
      },
    },
    content: value ?? internalValue,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      if (onChange) onChange(html);
      else setInternalValue(html);
    },
    editable: !disabled,
  });

  useEffect(() => {
    if (!editor) return;
    editor.on("selectionUpdate", ({ editor }) => {
      lastSelection.current = editor.state.selection;
    });
  }, [editor]);

  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      editor.commands.setContent(value, false, { preserveWhitespace: true });
    }
  }, [value, editor]);

  useEffect(() => {
    if (!editor) return;

    const handleSelectionUpdate = () => {
      const { from, to } = editor.state.selection;
      lastSelection.current = { from, to };
    };

    // Track on multiple events
    editor.on("selectionUpdate", handleSelectionUpdate);
    editor.on("focus", handleSelectionUpdate);
    editor.on("blur", handleSelectionUpdate); // Add blur event

    return () => {
      editor.off("selectionUpdate", handleSelectionUpdate);
      editor.off("focus", handleSelectionUpdate);
      editor.off("blur", handleSelectionUpdate);
    };
  }, [editor]);

  const insertPlaceholder = (placeholderKey: string) => {
    if (!editor) return;
    const placeholderText = `{{ ${placeholderKey} }} `;
    const selection = lastSelection.current;

    editor.chain().focus();

    if (selection) {
      editor
        .chain()
        .setTextSelection({ from: selection.from, to: selection.to })
        .insertContent(placeholderText)
        .run();
    } else {
      editor.chain().insertContent(placeholderText).run();
    }

    onPlaceholderInsert?.(placeholderKey);
    setShowPlaceholderMenu(false);
  };

  const openModal = (type: "link" | "image") => {
    setModal({ type, open: true });
    setModalInput("");
  };

  const closeModal = () => {
    setModal(null);
    setModalInput("");
  };

  const submitModal = () => {
    if (!editor || !modalInput) return;
    if (modal?.type === "link") {
      editor.chain().focus().setLink({ href: modalInput }).run();
    } else if (modal?.type === "image") {
      editor.chain().focus().setImage({ src: modalInput }).run();
    }
    closeModal();
  };

  const handleAddPlaceholder = () => {
    if (
      newPlaceholder.key.trim().length === 0 ||
      localPlaceholders.some((p) => p.key === newPlaceholder.key.trim())
    )
      return;
    const newItem: PlaceholderDef = {
      key: newPlaceholder.key.trim(),
      label: newPlaceholder.label.trim() || newPlaceholder.key.trim(),
      description: "",
      example: "",
    };
    setLocalPlaceholders((prev) => [...prev, newItem]);
    setNewPlaceholder({ key: "", label: "" });
    setShowAddPlaceholder(false);
  };

  const toolbarConfig = [
    {
      key: "bold",
      action: () => editor && editor.chain().focus().toggleBold().run(),
      icon: Bold,
      label: "Bold",
      active: () => editor && editor.isActive("bold"),
      aria: "Bold",
      disabled: disabled,
    },
    {
      key: "italic",
      action: () => editor && editor.chain().focus().toggleItalic().run(),
      icon: Italic,
      label: "Italic",
      active: () => editor && editor.isActive("italic"),
      aria: "Italic",
      disabled: disabled,
    },
    {
      key: "strikethrough",
      action: () => editor && editor.chain().focus().toggleStrike().run(),
      icon: Strikethrough,
      label: "Strikethrough",
      active: () => editor && editor.isActive("strike"),
      aria: "Strikethrough",
      disabled: disabled,
    },
    "divider",
    {
      key: "paragraph",
      action: () => {
        if (!editor) return;
        // Clear heading and set to paragraph
        editor.chain().focus().clearNodes().setParagraph().run();
      },
      icon: Pilcrow,
      label: "Paragraph",
      active: () => editor && editor.isActive("paragraph"),
      aria: "Paragraph",
      disabled: disabled,
    },
    {
      key: "h1",
      action: () => {
        if (!editor) return;
        editor.chain().focus().clearNodes().setHeading({ level: 1 }).run();
      },
      icon: Heading1,
      label: "Heading 1",
      active: () => editor && editor.isActive("heading", { level: 1 }),
      aria: "Heading 1",
      disabled: disabled,
    },
    {
      key: "h2",
      action: () => {
        if (!editor) return;
        editor.chain().focus().clearNodes().setHeading({ level: 2 }).run();
      },
      icon: Heading2,
      label: "Heading 2",
      active: () => editor && editor.isActive("heading", { level: 2 }),
      aria: "Heading 2",
      disabled: disabled,
    },
    {
      key: "h4",
      action: () => {
        if (!editor) return;
        editor.chain().focus().clearNodes().setHeading({ level: 4 }).run();
      },
      icon: Heading4,
      label: "Heading 4",
      active: () => editor && editor.isActive("heading", { level: 4 }),
      aria: "Heading 4",
      disabled: disabled,
    },
    "divider",
    {
      key: "bulletList",
      action: () => editor && editor.chain().focus().toggleBulletList().run(),
      icon: List,
      label: "Bulleted List",
      active: () => editor && editor.isActive("bulletList"),
      aria: "Bulleted List",
      disabled: disabled,
    },
    {
      key: "orderedList",
      action: () => editor && editor.chain().focus().toggleOrderedList().run(),
      icon: ListOrdered,
      label: "Numbered List",
      active: () => editor && editor.isActive("orderedList"),
      aria: "Numbered List",
      disabled: disabled,
    },
    {
      key: "blockquote",
      action: () => editor && editor.chain().focus().toggleBlockquote().run(),
      icon: Quote,
      label: "Blockquote",
      active: () => editor && editor.isActive("blockquote"),
      aria: "Blockquote",
      disabled: disabled,
    },
    {
      key: "code",
      action: () => editor && editor.chain().focus().toggleCode().run(),
      icon: Code,
      label: "Inline Code",
      active: () => editor && editor.isActive("code"),
      aria: "Inline Code",
      disabled: disabled,
    },
    "divider",
    {
      key: "placeholder",
      action: () => setShowPlaceholderMenu((val) => !val),
      icon: ChevronDown,
      label: "Insert Placeholder",
      active: () => showPlaceholderMenu,
      aria: "Insert Placeholder",
      disabled: disabled,
      isPlaceholderBtn: true,
    },
    {
      key: "addPlaceholder",
      action: () => setShowAddPlaceholder(true),
      icon: Plus,
      label: "Add Placeholder",
      active: () => false,
      aria: "Add Placeholder",
      disabled: disabled,
      isAddPlaceholder: true,
    },
    "divider",
    {
      key: "link",
      action: () => openModal("link"),
      icon: LinkIcon,
      label: "Insert Link",
      active: () => false,
      aria: "Insert Link",
      disabled: disabled,
    },
    {
      key: "image",
      action: () => openModal("image"),
      icon: ImageIcon,
      label: "Insert Image",
      active: () => false,
      aria: "Insert Image",
      disabled: disabled,
    },
    "divider",
    {
      key: "undo",
      action: () => editor && editor.chain().focus().undo().run(),
      icon: Undo,
      label: "Undo",
      active: () => false,
      aria: "Undo",
      disabled: !editor?.can().undo() || disabled,
    },
    {
      key: "redo",
      action: () => editor && editor.chain().focus().redo().run(),
      icon: Redo,
      label: "Redo",
      active: () => false,
      aria: "Redo",
      disabled: !editor?.can().redo() || disabled,
    },
  ];

  if (!editor) {
    return (
      <div className="flex items-center justify-center p-8">
        Loading editor…
      </div>
    );
  }

  return (
    <div className={cn("border rounded-lg", className)}>
      <div className="border-b p-2 flex flex-wrap gap-1 relative">
        {toolbarConfig.map((cfg, idx) => {
          if (typeof cfg === "string" && cfg === "divider") {
            return (
              <div key={`divider-${idx}`} className="w-px h-6 bg-border mx-1" />
            );
          }
          if (typeof cfg === "object" && "icon" in cfg) {
            const Icon = cfg.icon;
            // Placeholders popover
            if (cfg.isPlaceholderBtn) {
              return (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="text-sm flex gap-2 items-center"
                      aria-label={cfg.aria}
                      title={cfg.label}
                      disabled={cfg.disabled}
                    >
                      <ChevronDown size={14} /> Placeholders
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent className="w-[250px]">
                    <DropdownMenuLabel className="text-xs font-semibold">
                      Insert Placeholder
                    </DropdownMenuLabel>

                    {localPlaceholders.length === 0 ? (
                      <div className="text-xs text-muted-foreground px-2 py-1">
                        No placeholders
                      </div>
                    ) : (
                      localPlaceholders.map((ph: any) => (
                        <DropdownMenuItem
                          key={ph.key}
                          onClick={() => insertPlaceholder(ph.key)}
                          disabled={disabled}
                          title={ph.description}
                          aria-label={ph.label}
                        >
                          {ph.label}
                        </DropdownMenuItem>
                      ))
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              );
            }
            // Add new placeholder
            if (cfg.isAddPlaceholder) {
              return (
                <Button
                  key={cfg.key}
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={cfg.action}
                  className="h-8 w-8 p-0"
                  aria-label={cfg.aria}
                  title={cfg.label}
                  disabled={cfg.disabled}
                  tabIndex={0}
                >
                  <cfg.icon className="h-4 w-4" />
                </Button>
              );
            }
            return (
              <Button
                key={cfg.key}
                type="button"
                variant="ghost"
                size="sm"
                onClick={cfg.action}
                className={cn(
                  "h-8 w-8 p-0",
                  cfg.active && cfg.active() && "bg-gray-100"
                )}
                aria-label={cfg.aria}
                title={cfg.label}
                disabled={cfg.disabled}
                tabIndex={0}
              >
                <Icon className="h-4 w-4" />
              </Button>
            );
          }
          return null;
        })}
        {showAddPlaceholder && (
          <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 max-w-xs w-[280px] z-50 bg-white border rounded shadow p-4">
            <Paragraph>Add Placeholder</Paragraph>
            <Input
              type="text"
              placeholder="Key (e.g. user.name)"
              value={newPlaceholder.key}
              onChange={(e) =>
                setNewPlaceholder({
                  ...newPlaceholder,
                  key: e.target.value.replace(/[^\w.]/g, ""),
                })
              }
              autoFocus
              maxLength={32}
              className="my-2"
            />
            <Input
              type="text"
              placeholder="Label (optional)"
              value={newPlaceholder.label}
              onChange={(e) =>
                setNewPlaceholder({ ...newPlaceholder, label: e.target.value })
              }
              maxLength={40}
            />
            <div className="flex justify-end gap-2 mt-2">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                tabIndex={0}
                onClick={() => {
                  setShowAddPlaceholder(false);
                  setNewPlaceholder({ key: "", label: "" });
                }}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                variant="default"
                tabIndex={0}
                disabled={
                  newPlaceholder.key.trim().length === 0 ||
                  localPlaceholders.some(
                    (p) => p.key === newPlaceholder.key.trim()
                  )
                }
                onClick={handleAddPlaceholder}
              >
                Add
              </Button>
            </div>
            {newPlaceholder.key &&
              localPlaceholders.some(
                (p) => p.key === newPlaceholder.key.trim()
              ) && (
                <div className="text-xs text-red-500 mt-1">
                  Placeholder with this key already exists.
                </div>
              )}
          </div>
        )}
      </div>
      <div className="relative">
        <EditorContent
          editor={editor}
          className="[&_.ProseMirror]:outline-none"
        />
      </div>

      {modal?.open && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 max-w-xs w-full">
            <div className="mb-4">
              <h3 className="text-base font-medium mb-2">
                {modal.type === "link" ? "Insert Link" : "Insert Image"}
              </h3>
              <input
                type="url"
                className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring"
                placeholder={
                  modal.type === "link"
                    ? "https://example.com"
                    : "https://image-url.com/image.png"
                }
                value={modalInput}
                onChange={(e) => setModalInput(e.target.value)}
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                onClick={closeModal}
                type="button"
                size="sm"
                variant="ghost"
                aria-label="Cancel"
                tabIndex={0}
              >
                Cancel
              </Button>
              <Button
                onClick={submitModal}
                type="button"
                size="sm"
                variant="default"
                aria-label="Insert"
                tabIndex={0}
                disabled={!modalInput}
              >
                Insert
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RichTextEditor;
