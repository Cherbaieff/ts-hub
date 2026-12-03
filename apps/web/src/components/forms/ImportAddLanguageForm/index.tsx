import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TriangleAlert } from "lucide-react";
import { cn } from "cn";
import { getAxiosErrorStatus } from "@/lib/get-axios-error-status";
import {
  SELECTABLE_TRANSLATION_LOCALES,
  getLocaleLabel,
} from "@/lib/locales";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseCheckbox } from "@/components/BaseComponents/BaseCheckbox";
import { BaseSelect } from "@/components/BaseComponents/BaseSelect";
import { BaseFileDropzone } from "@/components/BaseComponents/BaseFileDropzone";
import { BaseJsonCodeBlock } from "@/components/BaseComponents/BaseJsonCodeBlock";
import { FieldLabel } from "@/components/ui/field";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import { useTranslationFiles } from "@/api/hooks/files";
import { useImportTranslationFile } from "@/api/hooks/translationJson";
import type {
  ImportLanguageResponseDto,
  TranslationValueResponseDtoLocale,
} from "@/api/generated/models";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

type ImportAddLanguageFormProps = {
  slug: string;
  projectName?: string;
  defaultNamespace?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function SummaryTile({
  value,
  label,
  sublabel,
  tone = "default",
}: {
  value: number;
  label: string;
  sublabel: string;
  tone?: "default" | "positive" | "warning";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 rounded-lg border p-3",
        tone === "warning"
          ? "border-amber-500/40 bg-amber-500/5"
          : "border-border bg-muted/40",
      )}
    >
      <span
        className={cn(
          "text-2xl font-semibold",
          tone === "positive" && "text-emerald-500",
          tone === "warning" && "text-amber-500",
          tone === "default" && "text-foreground",
        )}
      >
        {value.toLocaleString()}
      </span>
      <span className="text-sm text-foreground">{label}</span>
      <span className="text-xs text-muted-foreground">{sublabel}</span>
    </div>
  );
}

export function ImportAddLanguageForm({
  slug,
  projectName,
  defaultNamespace,
  open,
  onOpenChange,
}: ImportAddLanguageFormProps) {
  const { data: files } = useTranslationFiles(slug);

  const [namespace, setNamespace] = useState("");
  const [targetLocale, setTargetLocale] =
    useState<TranslationValueResponseDtoLocale>(
      SELECTABLE_TRANSLATION_LOCALES[0],
    );
  const [file, setFile] = useState<File | null>(null);
  const [parsedJson, setParsedJson] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const [previewResult, setPreviewResult] =
    useState<ImportLanguageResponseDto | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setNamespace(defaultNamespace ?? "");
    setTargetLocale(SELECTABLE_TRANSLATION_LOCALES[0]);
    setFile(null);
    setParsedJson(null);
    setParseError(null);
    setConfirmed(false);
    setPreviewResult(null);
    setPreviewError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleFileSelected = useCallback((selected: File) => {
    setFile(selected);
    setParsedJson(null);
    setConfirmed(false);

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      setParseError("File is larger than 10 MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const text = String(reader.result ?? "");
      let parsed: unknown;

      try {
        parsed = JSON.parse(text);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Invalid JSON";
        setParseError(`Not valid JSON: ${message}`);
        return;
      }

      if (
        typeof parsed !== "object" ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        setParseError(
          "Expected a JSON object, not an array or a primitive value.",
        );
        return;
      }

      setParseError(null);
      setParsedJson(parsed as Record<string, unknown>);
    };

    reader.onerror = () => setParseError("Could not read this file.");
    reader.readAsText(selected);
  }, []);

  const { mutateAsync: previewImport, isPending: isPreviewLoading } =
    useImportTranslationFile();
  const { mutateAsync: submitImport, isPending: isSubmitting } =
    useImportTranslationFile();

  const previewRequestIdRef = useRef(0);

  useEffect(() => {
    if (!namespace || !parsedJson || parseError) {
      setPreviewResult(null);
      setPreviewError(null);
      return;
    }

    const requestId = ++previewRequestIdRef.current;
    setConfirmed(false);
    setPreviewError(null);

    previewImport({
      slug,
      data: {
        mode: "add-language",
        namespace,
        locale: targetLocale,
        translations: parsedJson,
        dryRun: true,
      },
    })
      .then((result) => {
        if (previewRequestIdRef.current !== requestId) return;
        setPreviewResult(result as ImportLanguageResponseDto);
      })
      .catch((error) => {
        if (previewRequestIdRef.current !== requestId) return;
        setPreviewResult(null);
        const status = getAxiosErrorStatus(error);
        setPreviewError(
          status === 404
            ? "This file no longer exists — pick another one."
            : "Could not preview this import.",
        );
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [namespace, targetLocale, parsedJson, parseError, slug]);

  const wouldCreate = previewResult?.wouldCreate ?? 0;
  const canSubmit =
    Boolean(previewResult) && !previewError && confirmed && wouldCreate > 0;

  const localeLabel = getLocaleLabel(targetLocale);

  const handleSubmit = useCallback(async () => {
    if (!parsedJson || !canSubmit) return;

    try {
      const response = (await submitImport({
        slug,
        data: {
          mode: "add-language",
          namespace,
          locale: targetLocale,
          translations: parsedJson,
        },
      })) as ImportLanguageResponseDto;

      toast.success(
        `Added ${response.created.toLocaleString()} translations to ${namespace}.json`,
      );
      onOpenChange(false);
    } catch (error) {
      const status = getAxiosErrorStatus(error);

      toast.error(
        status === 404
          ? "This file no longer exists — pick another one."
          : "Something went wrong importing this file.",
      );
    }
  }, [
    parsedJson,
    canSubmit,
    submitImport,
    slug,
    namespace,
    targetLocale,
    onOpenChange,
  ]);

  const fileOptions =
    files?.map((candidate) => ({
      value: candidate.namespace,
      label: candidate.namespace,
    })) ?? [];

  const localeOptions = SELECTABLE_TRANSLATION_LOCALES.map((locale) => ({
    value: locale,
    label: getLocaleLabel(locale),
  }));

  return (
    <BaseDialog
      title="Import → Add language"
      description={
        <>
          Project{" "}
          <span className="font-semibold text-foreground">
            {projectName}
          </span>{" "}
          · adds values to existing keys, no keys are created
        </>
      }
      showCloseButton
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="sm:max-w-xl"
      actionButton={
        <BaseButton
          label={
            previewResult
              ? `Add ${wouldCreate.toLocaleString()} translations`
              : "Add translations"
          }
          size="lg"
          isDisabled={!canSubmit}
          isLoading={isSubmitting}
          onClick={handleSubmit}
        />
      }
      cancelButton={
        <BaseButton label="Cancel" size="lg" variant="secondary" />
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <FieldLabel>File</FieldLabel>
            <BaseSelect
              value={namespace || null}
              onValueChange={(value) => setNamespace(value ?? "")}
              options={fileOptions}
              placeholder="Select a file"
              emptyMessage="No files yet"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel>Language</FieldLabel>
            <BaseSelect
              value={targetLocale}
              onValueChange={(value) =>
                value &&
                setTargetLocale(value as TranslationValueResponseDtoLocale)
              }
              options={localeOptions}
            />
            <p className="text-xs text-muted-foreground">
              English is not in the list: it is the source
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel>JSON file</FieldLabel>
          <BaseFileDropzone
            file={file}
            fileDescription={
              file
                ? `${Math.round(file.size / 1024)} KB · ${
                    parseError ? "error" : "parsed OK"
                  }`
                : undefined
            }
            error={parseError}
            onFileSelected={handleFileSelected}
          />
        </div>

        {previewError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <span>{previewError}</span>
          </div>
        )}

        {parsedJson && !parseError && (
          <Tabs defaultValue="summary">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="json">JSON preview</TabsTrigger>
            </TabsList>

            <TabsContent value="summary">
              {isPreviewLoading ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Comparing with existing keys…
                </p>
              ) : previewResult ? (
                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-3 gap-3">
                    <SummaryTile
                      value={wouldCreate}
                      label="will be added"
                      sublabel={`${targetLocale} values`}
                      tone="positive"
                    />
                    <SummaryTile
                      value={previewResult.skippedExisting}
                      label="already exist, kept"
                      sublabel="never overwritten"
                    />
                    <SummaryTile
                      value={previewResult.unknownTotal}
                      label="not in English, skipped"
                      sublabel="keys are not created"
                      tone={
                        previewResult.unknownTotal > 0 ? "warning" : "default"
                      }
                    />
                  </div>

                  {previewResult.unknownTotal > 0 && (
                    <div className="flex flex-col gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/5 p-3">
                      <span className="text-sm font-medium text-amber-500">
                        Skipped keys (not found in English)
                      </span>
                      <div className="max-h-48 overflow-y-auto rounded-md border border-border bg-background">
                        {previewResult.unknownKeys.map((path, index) => (
                          <div
                            key={index}
                            className="flex gap-3 border-b border-border px-3 py-2 last:border-b-0"
                          >
                            <span className="shrink-0 font-mono text-xs text-muted-foreground">
                              {index + 1}
                            </span>
                            <code className="font-mono text-xs break-all text-foreground">
                              {path.join(" › ")}
                            </code>
                          </div>
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Showing {previewResult.unknownKeys.length} of{" "}
                        {previewResult.unknownTotal.toLocaleString()}
                        {previewResult.unknownTotal >
                        previewResult.unknownKeys.length
                          ? " · long keys wrap to full length · list scrolls"
                          : ""}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Select a file and language to preview this import.
                </p>
              )}
            </TabsContent>

            <TabsContent value="json">
              <BaseJsonCodeBlock
                value={parsedJson}
                maxLines={40}
                className="max-h-72"
              />
            </TabsContent>
          </Tabs>
        )}

        <BaseCheckbox
          id="import-add-language-confirm"
          checked={confirmed}
          onCheckedChange={setConfirmed}
          label={`I confirm this is the ${localeLabel} file`}
          isDisabled={!previewResult || Boolean(previewError)}
        />
      </div>
    </BaseDialog>
  );
}
