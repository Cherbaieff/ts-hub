import { TriangleAlert } from "lucide-react";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseTypography } from "@/components/BaseComponents/BaseTypography";
import { Card } from "@/components/ui/card";
import type { SimilarKeyDto } from "@/api/generated/models";

type SimilarKeysBlockProps = {
  similarKeys: SimilarKeyDto[];
  onCancel: () => void;
  onConfirm: () => void;
  isConfirming?: boolean;
};

export function SimilarKeysBlock({
  similarKeys,
  onCancel,
  onConfirm,
  isConfirming = false,
}: SimilarKeysBlockProps) {
  return (
    <Card className="flex flex-col gap-4 border-amber-500/40 bg-amber-500/5 p-4">
      <div className="flex items-center gap-2 text-amber-500">
        <TriangleAlert className="size-4 shrink-0" />
        <BaseTypography variant="small" text="Similar keys already exist" />
      </div>

      <p className="text-sm text-muted-foreground">
        These existing keys in this file differ from the new one only in
        spelling:
      </p>

      <ul className="flex flex-col gap-1.5">
        {similarKeys.map((key) => (
          <li key={key.id}>
            <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
              {key.path.join(" › ")}
            </code>
          </li>
        ))}
      </ul>

      <div className="flex justify-end gap-2">
        <BaseButton
          type="button"
          label="Cancel"
          variant="secondary"
          onClick={onCancel}
        />
        <BaseButton
          type="button"
          label="Create anyway"
          isLoading={isConfirming}
          onClick={onConfirm}
        />
      </div>
    </Card>
  );
}
