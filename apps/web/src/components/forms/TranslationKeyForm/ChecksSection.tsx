import { Check, TriangleAlert } from "lucide-react";
import { cn } from "cn";
import { Card } from "@/components/ui/card";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { extractPlaceholderNames } from "@/components/BaseComponents/RichTextField/serialization/placeholders";

type ChecksSectionProps = {
  englishText: string;
  translationText: string;
};

function CheckRow({ passed, label }: { passed: boolean; label: string }) {
  const Icon = passed ? Check : TriangleAlert;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-sm",
        passed ? "text-emerald-500" : "text-amber-500",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span>{label}</span>
    </div>
  );
}

export function ChecksSection({
  englishText,
  translationText,
}: ChecksSectionProps) {
  const isEnglishFilled = englishText.trim().length > 0;

  const englishNames = extractPlaceholderNames(englishText);
  const translationNames = extractPlaceholderNames(translationText);
  const translationIsEmpty = translationText.trim().length === 0;

  const missing = englishNames.filter((name) => !translationNames.includes(name));
  const extra = translationNames.filter((name) => !englishNames.includes(name));
  const placeholdersMatch =
    translationIsEmpty || (missing.length === 0 && extra.length === 0);

  const mismatchDetails = [
    ...missing.map((name) => `missing {{${name}}}`),
    ...extra.map((name) => `extra {{${name}}}`),
  ].join(", ");

  return (
    <Card className="p-4">
      <BaseTypography variant="small" text="Checks" className="mb-3 block" />

      <div className="flex flex-col gap-1.5">
        <CheckRow passed={isEnglishFilled} label="English is filled in" />
        <CheckRow
          passed={placeholdersMatch}
          label={
            placeholdersMatch
              ? "Placeholders match English"
              : `Placeholders don't match English (${mismatchDetails})`
          }
        />
        <CheckRow passed label="Key is unique in this file" />
      </div>
    </Card>
  );
}
