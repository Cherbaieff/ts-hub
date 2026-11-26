import { useState } from "react";
import { X } from "lucide-react";
import { cn } from "cn";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const USED_PLACEHOLDER_NAMES = ["childName", "count"];

const NAME_REGEX = /^[a-z][a-zA-Z0-9]*$/;

type PlaceholderPanelProps = {
  selectedText: string;
  onConfirm: (name: string) => void;
  onCancel: () => void;
};

export function PlaceholderPanel({
  selectedText,
  onConfirm,
  onCancel,
}: PlaceholderPanelProps) {
  const [name, setName] = useState("");
  const isValid = NAME_REGEX.test(name);
  const isTouched = name.length > 0;

  const handleAdd = () => {
    if (!isValid) return;
    onConfirm(name);
  };

  return (
    <div className="rounded-lg border border-input p-3 transition-colors focus-within:border-editor-focus focus-within:ring-3 focus-within:ring-editor-focus/30">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">
          Make &ldquo;{selectedText}&rdquo; a placeholder
        </span>
        <BaseButton
          type="button"
          label=""
          aria-label="Cancel"
          variant="ghost"
          size="icon-xs"
          icon={<X />}
          onClick={onCancel}
        />
      </div>

      <div className="mt-2 flex items-end gap-2">
        <div className="flex-1">
          <Label
            htmlFor="placeholder-name"
            className="mb-1.5 text-xs text-muted-foreground"
          >
            Name
          </Label>
          <Input
            id="placeholder-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                handleAdd();
              }
            }}
          />
        </div>
        <BaseButton
          type="button"
          label="Add"
          isDisabled={!isValid}
          onClick={handleAdd}
        />
      </div>

      {isTouched && (
        <p
          className={cn(
            "mt-1.5 text-xs",
            isValid ? "text-emerald-500" : "text-destructive",
          )}
        >
          {isValid
            ? "✓ Valid name (letters and digits, camelCase)"
            : "Use letters and digits only, starting with a lowercase letter (camelCase)."}
        </p>
      )}

      <div className="mt-2 text-xs text-muted-foreground">
        Already used in the app:{" "}
        <span className="inline-flex gap-1.5">
          {USED_PLACEHOLDER_NAMES.map((usedName) => (
            <code
              key={usedName}
              role="button"
              className="cursor-pointer rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
              onClick={() => setName(usedName)}
            >
              {usedName}
            </code>
          ))}
        </span>
      </div>
    </div>
  );
}
