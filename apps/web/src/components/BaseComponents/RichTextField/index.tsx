import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extensions";
import {
  Bold,
  Braces,
  CornerDownLeft,
  Italic,
  Link as LinkIcon,
  Underline as UnderlineIcon,
} from "lucide-react";
import { cn } from "cn";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { PlaceholderChip } from "./extensions/placeholderChip";
import { PlaceholderPanel } from "./PlaceholderPanel";
import { serialize } from "./serialization/serialize";
import { parse } from "./serialization/parse";
import { NAME_RE } from "./serialization/grammar";

type RichTextFieldProps = {
  value: string;
  onChange: (value: string) => void;
  dir?: "ltr" | "rtl";
  placeholder?: string;
  className?: string;
  editable?: boolean;
};

type PlaceholderDraft = {
  from: number;
  to: number;
  text: string;
};

export function RichTextField({
  value,
  onChange,
  dir = "ltr",
  placeholder,
  className,
  editable = true,
}: RichTextFieldProps) {
  const [placeholderDraft, setPlaceholderDraft] =
    useState<PlaceholderDraft | null>(null);

  const editor = useEditor({
    shouldRerenderOnTransaction: true,
    editable,
    extensions: [
      StarterKit.configure({
        link: {
          HTMLAttributes: {
            class:
              "rounded-md px-1 italic underline bg-link-chip text-link-chip-foreground",
          },
        },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      PlaceholderChip,
    ],
    content: parse(value),
    onUpdate: ({ editor }) => {
      onChange(serialize(editor.getJSON()));
    },
    editorProps: {
      attributes: {
        dir,
        class: "tiptap min-h-32 outline-none",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== serialize(editor.getJSON())) {
      editor.commands.setContent(parse(value), { emitUpdate: false });
    }
  }, [value, editor]);

  useEffect(() => {
    editor?.setEditable(editable);
  }, [editable, editor]);

  if (!editor) return null;

  const handleSetLink = () => {
    const previousName = (editor.getAttributes("link").href as string) ?? "";
    const name = window.prompt(
      "Link name (camelCase, e.g. eligibleChildrenLink)",
      previousName,
    );

    if (name === null) return;

    if (name === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    if (!NAME_RE.test(name)) {
      window.alert(
        "Link name must be camelCase: letters and digits, starting with a lowercase letter.",
      );
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: name })
      .run();
  };

  const handleOpenPlaceholderPanel = () => {
    const { from, to, empty } = editor.state.selection;
    if (empty) return;

    const text = editor.state.doc.textBetween(from, to, " ");
    setPlaceholderDraft({ from, to, text });
  };

  const handleConfirmPlaceholder = (name: string) => {
    if (!placeholderDraft) return;

    editor
      .chain()
      .insertPlaceholderChip({
        from: placeholderDraft.from,
        to: placeholderDraft.to,
        name,
      })
      .run();

    setPlaceholderDraft(null);

    // The panel unmounts on the next render, and the dialog's focus
    // trap steals focus back before a synchronous editor.focus() lands.
    setTimeout(() => editor.commands.focus(), 0);
  };

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        className={cn(
          "rounded-lg border border-input bg-transparent transition-colors",
          editable
            ? "focus-within:border-editor-focus focus-within:ring-3 focus-within:ring-editor-focus/30"
            : "cursor-not-allowed bg-input/50 opacity-50",
        )}
      >
        {editable && (
          <div
            className="flex items-center gap-1 border-b border-input p-1.5"
            onMouseDown={(event) => event.preventDefault()}
          >
          <BaseButton
            type="button"
            label=""
            aria-label="Bold"
            size="icon-sm"
            variant={editor.isActive("bold") ? "secondary" : "ghost"}
            icon={<Bold />}
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
          <BaseButton
            type="button"
            label=""
            aria-label="Italic"
            size="icon-sm"
            variant={editor.isActive("italic") ? "secondary" : "ghost"}
            icon={<Italic />}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
          <BaseButton
            type="button"
            label=""
            aria-label="Underline"
            size="icon-sm"
            variant={editor.isActive("underline") ? "secondary" : "ghost"}
            icon={<UnderlineIcon />}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          />
          <BaseButton
            type="button"
            label=""
            aria-label="Link"
            size="icon-sm"
            variant={editor.isActive("link") ? "secondary" : "ghost"}
            icon={<LinkIcon />}
            onClick={handleSetLink}
          />
          <BaseButton
            type="button"
            label=""
            aria-label="Placeholder"
            size="icon-sm"
            variant="ghost"
            icon={<Braces />}
            isDisabled={editor.state.selection.empty}
            onClick={handleOpenPlaceholderPanel}
          />
          <BaseButton
            type="button"
            label="Break"
            size="sm"
            variant="ghost"
            icon={<CornerDownLeft />}
            onClick={() => editor.chain().focus().setHardBreak().run()}
          />
          </div>
        )}

        <EditorContent editor={editor} className="px-2.5 py-2 text-sm" />
      </div>

      {placeholderDraft && (
        <PlaceholderPanel
          selectedText={placeholderDraft.text}
          onConfirm={handleConfirmPlaceholder}
          onCancel={() => setPlaceholderDraft(null)}
        />
      )}
    </div>
  );
}
