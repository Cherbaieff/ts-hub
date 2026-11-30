import { useState, type ReactNode } from "react";
import type { JSONContent } from "@tiptap/core";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { parse } from "@/components/BaseComponents/RichTextField/serialization/parse";
import { extractPlaceholderNames } from "@/components/BaseComponents/RichTextField/serialization/placeholders";

type PreviewSectionProps = {
  keyLabel?: string;
  englishText: string;
  translationText: string;
  translationLocale: string;
};

function renderNode(
  node: JSONContent,
  values: Record<string, string>,
  key: string,
): ReactNode {
  if (node.type === "text") {
    let content: ReactNode = node.text ?? "";
    const marks = node.marks ?? [];

    if (marks.some((mark) => mark.type === "underline")) {
      content = <u>{content}</u>;
    }
    if (marks.some((mark) => mark.type === "italic")) {
      content = <em>{content}</em>;
    }
    if (marks.some((mark) => mark.type === "bold")) {
      content = <strong>{content}</strong>;
    }

    const link = marks.find((mark) => mark.type === "link");
    if (link) {
      content = (
        <span className="rounded-md bg-link-chip px-1 italic text-link-chip-foreground underline">
          {content}
        </span>
      );
    }

    return <span key={key}>{content}</span>;
  }

  if (node.type === "hardBreak") {
    return <br key={key} />;
  }

  if (node.type === "placeholderChip") {
    const name = (node.attrs?.name as string) ?? "";
    const value = values[name];
    return (
      <strong key={key}>
        {value && value.length > 0 ? value : `{{${name}}}`}
      </strong>
    );
  }

  return (
    <span key={key}>
      {node.content?.map((child, index) =>
        renderNode(child, values, `${key}-${index}`),
      )}
    </span>
  );
}

export function PreviewSection({
  keyLabel,
  englishText,
  translationText,
  translationLocale,
}: PreviewSectionProps) {
  const [values, setValues] = useState<Record<string, string>>({});

  const placeholderNames = Array.from(
    new Set([
      ...extractPlaceholderNames(englishText),
      ...extractPlaceholderNames(translationText),
    ]),
  );

  const translationIsEmpty = translationText.trim().length === 0;
  const localeCode = translationLocale.slice(0, 2).toUpperCase();

  return (
    <Card className="p-4">
      <BaseTypography
        variant="small"
        text="Preview · updates as you type"
        className="mb-3 block"
      />

      {keyLabel !== undefined && (
        <div className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>Key:</span>
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-foreground">
            {keyLabel}
          </code>
        </div>
      )}

      {placeholderNames.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {placeholderNames.map((name) => (
            <div key={name} className="flex flex-col gap-1">
              <Label
                htmlFor={`preview-${name}`}
                className="font-mono text-xs text-muted-foreground"
              >
                {name}
              </Label>
              <Input
                id={`preview-${name}`}
                className="h-8 w-32"
                value={values[name] ?? ""}
                onChange={(event) =>
                  setValues((previous) => ({
                    ...previous,
                    [name]: event.target.value,
                  }))
                }
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-1.5 text-sm">
        <div className="flex gap-2">
          <span className="w-7 shrink-0 font-mono text-xs text-muted-foreground">
            EN
          </span>
          <span>{renderNode(parse(englishText), values, "en")}</span>
        </div>
        <div className="flex gap-2">
          <span className="w-7 shrink-0 font-mono text-xs text-muted-foreground">
            {localeCode}
          </span>
          {translationIsEmpty ? (
            <span className="text-muted-foreground">— not added yet</span>
          ) : (
            <span>{renderNode(parse(translationText), values, "tr")}</span>
          )}
        </div>
      </div>
    </Card>
  );
}
