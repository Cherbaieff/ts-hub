import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Lock, TriangleAlert } from "lucide-react";
import { cn } from "cn";
import { getAxiosErrorStatus } from "@/lib/get-axios-error-status";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { BaseCheckbox } from "@/components/BaseComponents/BaseCheckbox";
import { BaseFileDropzone } from "@/components/BaseComponents/BaseFileDropzone";
import { BaseJsonCodeBlock } from "@/components/BaseComponents/BaseJsonCodeBlock";
import { countLeafStrings } from "@/components/BaseComponents/BaseJsonViewer/jsonStats";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useImportTranslationFile } from "@/api/hooks/translationJson";
import type { ImportNewFileResponseDto } from "@/api/generated/models";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

type ImportNewFileFormProps = {
  slug: string;
  projectName?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function formatFileSize(bytes: number): string {
  return `${Math.round(bytes / 1024)} KB`;
}

function deriveNamespace(fileName: string): string {
  return fileName.replace(/\.json$/i, "");
}

export function ImportNewFileForm({
  slug,
  projectName,
  open,
  onOpenChange,
}: ImportNewFileFormProps) {
  const [file, setFile] = useState<File | null>(null);
  const [parsedJson, setParsedJson] = useState<Record<string, unknown> | null>(
    null,
  );
  const [parseError, setParseError] = useState<string | null>(null);
  const [namespace, setNamespace] = useState("");
  const [namespaceError, setNamespaceError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFile(null);
    setParsedJson(null);
    setParseError(null);
    setNamespace("");
    setNamespaceError(null);
    setConfirmed(false);
  }, [open]);

  const handleFileSelected = useCallback((selected: File) => {
    setFile(selected);
    setParsedJson(null);
    setConfirmed(false);
    setNamespaceError(null);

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
        const message = error instanceof Error ? error.message : "Invalid JSON";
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
      setNamespace((current) => current || deriveNamespace(selected.name));
    };

    reader.onerror = () => setParseError("Could not read this file.");
    reader.readAsText(selected);
  }, []);

  const { mutateAsync: importFile, isPending: isImporting } =
    useImportTranslationFile();

  const keysCount = parsedJson ? countLeafStrings(parsedJson) : 0;
  const trimmedNamespace = namespace.trim();
  const canSubmit =
    Boolean(parsedJson) &&
    !parseError &&
    confirmed &&
    trimmedNamespace.length >= 2;

  const handleSubmit = useCallback(async () => {
    if (!parsedJson || !canSubmit) return;

    try {
      const response = (await importFile({
        slug,
        data: {
          mode: "new-file",
          namespace: trimmedNamespace,
          locale: "en-US",
          translations: parsedJson,
        },
      })) as ImportNewFileResponseDto;

      toast.success(
        `Imported ${response.keysCreated.toLocaleString()} keys into ${trimmedNamespace}.json`,
      );
      onOpenChange(false);
    } catch (error) {
      const status = getAxiosErrorStatus(error);

      if (status === 409) {
        setNamespaceError(
          "A file with this namespace already exists in this project.",
        );
        return;
      }

      toast.error("Something went wrong importing this file.");
    }
  }, [parsedJson, canSubmit, importFile, slug, trimmedNamespace, onOpenChange]);

  return (
    <BaseDialog
      title="Import → New file"
      description={
        <>
          Project{" "}
          <span className="font-semibold text-foreground">{projectName}</span> ·
          creates a new file with English keys and values
        </>
      }
      showCloseButton
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="sm:max-w-xl"
      actionButton={
        <BaseButton
          label={
            parsedJson
              ? `Create file with ${keysCount.toLocaleString()} keys`
              : "Create file"
          }
          size="lg"
          isDisabled={!canSubmit}
          isLoading={isImporting}
          onClick={handleSubmit}
        />
      }
      cancelButton={<BaseButton label="Cancel" size="lg" variant="secondary" />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
          <div className="text-sm">
            <p className="font-semibold text-destructive">
              ONLY THE ENGLISH SOURCE FILE
            </p>
            <p className="text-destructive/80">
              Keys are created from this file. Import English first. Other
              languages are added to the file afterwards.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <FieldLabel>Language</FieldLabel>
            <div className="relative">
              <Input value="English (en-US)" disabled className="pr-8" />
              <Lock className="absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <FieldLabel htmlFor="import-new-file-namespace">
              File name
            </FieldLabel>
            <div className="flex items-center gap-1.5">
              <Input
                id="import-new-file-namespace"
                value={namespace}
                onChange={(event) => {
                  setNamespace(event.target.value);
                  setNamespaceError(null);
                }}
              />
              <span className="text-sm text-muted-foreground">.json</span>
            </div>
            <p
              className={cn(
                "text-xs",
                namespaceError ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {namespaceError ??
                "Taken from the uploaded file, you can edit it"}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <FieldLabel>File</FieldLabel>
          <BaseFileDropzone
            file={file}
            fileDescription={
              file
                ? `${formatFileSize(file.size)} · ${
                    parseError ? "error" : "parsed OK"
                  }`
                : undefined
            }
            error={parseError}
            onFileSelected={handleFileSelected}
          />
        </div>

        {parsedJson && (
          <Tabs defaultValue="summary">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="json">JSON preview</TabsTrigger>
              </TabsList>
              <span className="text-sm font-medium text-foreground">
                {keysCount.toLocaleString()} keys will be created
              </span>
            </div>

            <TabsContent value="summary">
              <div className="flex flex-col items-start gap-1 rounded-lg border border-border bg-muted/40 p-4">
                <span className="text-2xl font-semibold text-foreground">
                  {keysCount.toLocaleString()}
                </span>
                <span className="text-sm text-muted-foreground">
                  keys will be created
                </span>
              </div>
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
          id="import-new-file-confirm"
          checked={confirmed}
          onCheckedChange={setConfirmed}
          label="I confirm this is the English file"
          isDisabled={!parsedJson}
        />
      </div>
    </BaseDialog>
  );
}
