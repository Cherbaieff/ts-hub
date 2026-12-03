import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, TriangleAlert } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import {
  addTranslationSchema,
  createKeySchema,
  type TranslationKeyFormValues,
} from "./schema";
import { normalizeKey } from "@/lib/normalize-key";
import { getAxiosErrorStatus } from "@/lib/get-axios-error-status";
import { toPlainText } from "@/components/BaseComponents/RichTextField/serialization/toPlainText";
import { BaseForm } from "@/components/BaseComponents/BaseForm";
import { BaseFormSection } from "@/components/BaseComponents/BaseForm/BaseFormSection";
import { BaseFormInput } from "@/components/BaseComponents/BaseForm/BaseFormInput";
import { BaseFormRichTextField } from "@/components/BaseComponents/BaseForm/BaseFormRichTextField";
import {
  BaseFormSelect,
  type BaseFormSelectOption,
} from "@/components/BaseComponents/BaseForm/BaseFormSelect";
import { BaseFormCheckbox } from "@/components/BaseComponents/BaseForm/BaseFormCheckbox";
import { BaseDialog } from "@/components/BaseComponents/BaseDialog";
import { BaseButton } from "@/components/BaseComponents/BaseButton";
import { Card } from "@/components/ui/card";
import { FieldLabel } from "@/components/ui/field";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useTranslationFiles } from "@/api/hooks/files";
import { useCreateTranslationKey } from "@/api/hooks/keys";
import {
  useCreateTranslationValue,
  useUpdateTranslationValue,
} from "@/api/hooks/values";
import type {
  SimilarKeyDto,
  SimilarKeyExistsResponseDto,
  TranslationKeyResponseDto,
} from "@/api/generated/models";
import { PreviewSection } from "./PreviewSection";
import { ChecksSection } from "./ChecksSection";
import { KeyPathHelpTooltip } from "./KeyPathHelpTooltip";
import { SimilarKeysBlock } from "./SimilarKeysBlock";

const TRANSLATION_LANGUAGE_OPTIONS: BaseFormSelectOption[] = [
  { value: "es-US", label: "Spanish (es-US)" },
  { value: "ar-SA", label: "Arabic (ar-SA)" },
];

const emptyValues: TranslationKeyFormValues = {
  translationFileId: "",
  sameAsEnglish: true,
  keyPath: "",
  englishText: "",
  translationLocale: TRANSLATION_LANGUAGE_OPTIONS[0].value,
  translationText: "",
};

function computeKeyPathSegments(values: {
  sameAsEnglish: boolean;
  englishText: string;
  keyPath?: string;
}): string[] {
  if (values.sameAsEnglish) {
    const text = toPlainText(values.englishText ?? "").trim();
    return text.length > 0 ? [text] : [];
  }

  return (values.keyPath ?? "")
    .split(".")
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function extractSimilarKeys(error: unknown): SimilarKeyDto[] | null {
  if (!axios.isAxiosError(error)) return null;

  const data = error.response?.data as
    | Partial<SimilarKeyExistsResponseDto>
    | undefined;

  if (data?.code !== "SIMILAR_KEY_EXISTS") return null;

  return data.similar ?? [];
}

type PendingKeyCreation = {
  translationFileId: number;
  path: string[];
  text: string;
  formData: TranslationKeyFormValues;
};

type TranslationKeyFormProps = {
  slug: string;
  editKey?: TranslationKeyResponseDto;
  initialTranslationLocale?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function TranslationKeyForm({
  slug,
  editKey,
  initialTranslationLocale,
  open,
  onOpenChange,
}: TranslationKeyFormProps) {
  const isEdit = Boolean(editKey);

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const isModalOpen = isControlled ? open : internalOpen;

  const [createdKeyId, setCreatedKeyId] = useState<number | null>(null);
  const [similarKeys, setSimilarKeys] = useState<SimilarKeyDto[] | null>(null);
  const [pendingKeyCreation, setPendingKeyCreation] =
    useState<PendingKeyCreation | null>(null);

  const { data: files } = useTranslationFiles(slug);
  const file = editKey
    ? files?.find((candidate) => candidate.id === editKey.translationFileId)
    : undefined;

  const {
    control,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { isValid },
  } = useForm<TranslationKeyFormValues>({
    defaultValues: emptyValues,
    mode: "onTouched",
    resolver: zodResolver(isEdit ? addTranslationSchema : createKeySchema),
  });

  const sameAsEnglish = useWatch({ control, name: "sameAsEnglish" });
  const keyPath = useWatch({ control, name: "keyPath" }) ?? "";
  const translationLocale = useWatch({ control, name: "translationLocale" });
  const translationDir = translationLocale === "ar-SA" ? "rtl" : "ltr";
  const englishText = useWatch({ control, name: "englishText" });
  const translationText = useWatch({ control, name: "translationText" }) ?? "";
  const watchedFileId = useWatch({ control, name: "translationFileId" });
  const relevantFileId = editKey
    ? editKey.translationFileId
    : Number(watchedFileId);
  const relevantNamespace =
    files?.find((candidate) => candidate.id === relevantFileId)?.namespace ??
    "";

  useEffect(() => {
    if (!isModalOpen) return;
    setCreatedKeyId(null);
    setSimilarKeys(null);
    setPendingKeyCreation(null);

    if (editKey) {
      const englishValue = editKey.translationValues.find(
        (value) => value.locale === "en-US",
      );
      reset({
        ...emptyValues,
        englishText: englishValue?.text ?? "",
        translationLocale:
          initialTranslationLocale ?? emptyValues.translationLocale,
      });
    } else {
      reset(emptyValues);
    }
  }, [isModalOpen, editKey, initialTranslationLocale, reset]);

  useEffect(() => {
    if (!isModalOpen || !editKey) return;

    const existing = editKey.translationValues.find(
      (value) => value.locale === translationLocale,
    );
    setValue("translationText", existing?.text ?? "");
  }, [isModalOpen, editKey, translationLocale, setValue]);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const { mutateAsync: createKey, isPending: isCreatingKey } =
    useCreateTranslationKey(slug);
  const { mutateAsync: createValue } = useCreateTranslationValue(
    relevantFileId,
    slug,
    relevantNamespace,
  );
  const { mutateAsync: updateValue } = useUpdateTranslationValue(
    relevantFileId,
    slug,
    relevantNamespace,
  );

  const applyKeyCreationError = useCallback(
    (error: unknown) => {
      const status = getAxiosErrorStatus(error);

      if (status === 409) {
        setValue("sameAsEnglish", false);
        setError("keyPath", {
          type: "server",
          message: "A key with this path already exists in this file.",
        });
        return;
      }

      if (status === 404) {
        setError("translationFileId", {
          type: "server",
          message: "This file no longer exists — pick another one.",
        });
        return;
      }

      toast.error("Something went wrong creating the key.");
    },
    [setError, setValue],
  );

  const applyValueError = useCallback(
    (error: unknown) => {
      const status = getAxiosErrorStatus(error);

      if (status === 409) {
        setError("translationLocale", {
          type: "server",
          message: "A translation for this language already exists.",
        });
        return;
      }

      if (status === 400) {
        setError("translationLocale", {
          type: "server",
          message: "This language isn't supported.",
        });
        return;
      }

      toast.error("Something went wrong saving the translation.");
    },
    [setError],
  );

  const finishAfterKeyCreated = useCallback(
    async (keyId: number, formData: TranslationKeyFormValues) => {
      if ((formData.translationText ?? "").trim().length > 0) {
        try {
          await createValue({
            translationKeyId: keyId,
            data: {
              text: formData.translationText ?? "",
              locale: formData.translationLocale,
            },
          });
        } catch (error) {
          applyValueError(error);
          return;
        }
      }

      handleOpenChange(false);
    },
    [createValue, applyValueError, handleOpenChange],
  );

  const attemptCreateKey = useCallback(
    async (
      translationFileId: number,
      path: string[],
      text: string,
      formData: TranslationKeyFormValues,
      confirmSimilar?: boolean,
    ) => {
      try {
        const created = await createKey({
          translationFileId,
          data: confirmSimilar ? { path, text, confirmSimilar } : { path, text },
        });
        setCreatedKeyId(created.id);
        setSimilarKeys(null);
        setPendingKeyCreation(null);
        await finishAfterKeyCreated(created.id, formData);
      } catch (error) {
        const similar = extractSimilarKeys(error);

        if (similar) {
          setPendingKeyCreation({ translationFileId, path, text, formData });
          setSimilarKeys(similar);
          return;
        }

        applyKeyCreationError(error);
      }
    },
    [createKey, finishAfterKeyCreated, applyKeyCreationError],
  );

  const handleConfirmSimilar = useCallback(() => {
    if (!pendingKeyCreation) return;

    void attemptCreateKey(
      pendingKeyCreation.translationFileId,
      pendingKeyCreation.path,
      pendingKeyCreation.text,
      pendingKeyCreation.formData,
      true,
    );
  }, [attemptCreateKey, pendingKeyCreation]);

  const handleCancelSimilar = useCallback(() => {
    setSimilarKeys(null);
    setPendingKeyCreation(null);
  }, []);

  const onSubmit = useCallback(
    async (data: TranslationKeyFormValues) => {
      if (isEdit && editKey) {
        const existing = editKey.translationValues.find(
          (value) => value.locale === data.translationLocale,
        );

        try {
          if (existing) {
            await updateValue({
              translationKeyId: editKey.id,
              locale: data.translationLocale as "es-US" | "ar-SA",
              data: { text: data.translationText ?? "" },
            });
          } else {
            await createValue({
              translationKeyId: editKey.id,
              data: {
                text: data.translationText ?? "",
                locale: data.translationLocale,
              },
            });
          }
        } catch (error) {
          applyValueError(error);
          return;
        }

        handleOpenChange(false);
        return;
      }

      if (createdKeyId !== null) {
        await finishAfterKeyCreated(createdKeyId, data);
        return;
      }

      const path = computeKeyPathSegments({
        sameAsEnglish: data.sameAsEnglish,
        englishText: data.englishText,
        keyPath: data.keyPath,
      });

      await attemptCreateKey(
        Number(data.translationFileId),
        path,
        data.englishText,
        data,
      );
    },
    [
      isEdit,
      editKey,
      createdKeyId,
      updateValue,
      createValue,
      applyValueError,
      attemptCreateKey,
      finishAfterKeyCreated,
      handleOpenChange,
    ],
  );

  const fileOptions: BaseFormSelectOption[] =
    files?.map((candidate) => ({
      value: String(candidate.id),
      label: candidate.namespace,
    })) ?? [];

  const hasNoFiles = !isEdit && (files?.length ?? 0) === 0;

  const englishPlainText = toPlainText(englishText ?? "").trim();
  const trimmedKeyPath = keyPath.trim();
  const keyLooksLikeValue =
    !sameAsEnglish &&
    trimmedKeyPath.length > 0 &&
    englishPlainText.length > 0 &&
    trimmedKeyPath !== englishPlainText &&
    normalizeKey(trimmedKeyPath) === normalizeKey(englishPlainText);

  const previewPathSegments = computeKeyPathSegments({
    sameAsEnglish,
    englishText: englishText ?? "",
    keyPath,
  });
  const previewKeyLabel =
    previewPathSegments.length > 0 ? previewPathSegments.join(" › ") : "—";

  return (
    <BaseDialog
      title={isEdit ? "Add translation" : "Add Translation Key"}
      showCloseButton
      open={isModalOpen}
      onOpenChange={handleOpenChange}
      contentClassName="sm:max-w-5xl"
      triggerButton={
        isEdit || isControlled ? undefined : hasNoFiles ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <span className="inline-block">
                    <BaseButton
                      label="Add Translation Key"
                      size="lg"
                      icon={<Plus />}
                      isDisabled
                    />
                  </span>
                }
              />
              <TooltipContent>
                This project has no translation files yet — add one before
                adding keys.
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <BaseButton label="Add Translation Key" size="lg" icon={<Plus />} />
        )
      }
      actionButton={
        <BaseButton
          label="Save"
          type="submit"
          form="translation-key-form"
          size="lg"
          isDisabled={!isValid || Boolean(similarKeys)}
        />
      }
      cancelButton={<BaseButton label="Cancel" size="lg" variant="secondary" />}
    >
      <BaseForm id="translation-key-form" onSubmit={handleSubmit(onSubmit)}>
        {similarKeys ? (
          <SimilarKeysBlock
            similarKeys={similarKeys}
            onCancel={handleCancelSimilar}
            onConfirm={handleConfirmSimilar}
            isConfirming={isCreatingKey}
          />
        ) : (
        <BaseFormSection>
          {isEdit ? (
            <div className="flex items-center gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">File </span>
                <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  {file?.namespace ?? "—"}
                </code>
              </div>
              <div>
                <span className="text-muted-foreground">Key path </span>
                <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
                  {editKey?.path.join(" › ")}
                </code>
                <span className="ml-1 text-xs text-muted-foreground">
                  read-only
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-4">
              <BaseFormSelect
                className="w-64"
                name="translationFileId"
                control={control}
                label="File"
                placeholder="Select a file"
                options={fileOptions}
              />

              <div className="flex flex-col gap-2">
                <div className="mt-1 flex items-center gap-1.5">
                  <BaseFormCheckbox
                    name="sameAsEnglish"
                    control={control}
                    label="Key path is the same as English text"
                    isDisabled={!watchedFileId}
                  />
                  <KeyPathHelpTooltip />
                </div>

                {!sameAsEnglish && (
                  <BaseFormInput
                    className="w-80"
                    name="keyPath"
                    control={control}
                    inputProps={{ placeholder: "dashboard.resources.reached" }}
                  />
                )}

                {keyLooksLikeValue && (
                  <div className="flex max-w-80 items-start gap-2 text-sm text-amber-500">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                    <span>
                      Key differs from the text only in spelling. Make sure
                      your code uses exactly this key
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-8">
            <Card className="flex flex-col gap-4 p-4">
              <div className="flex h-10 items-center">
                <FieldLabel htmlFor="englishText">English · source</FieldLabel>
              </div>
              <BaseFormRichTextField
                name="englishText"
                control={control}
                editable={!isEdit && Boolean(watchedFileId)}
              />
            </Card>

            <Card className="flex flex-col gap-4 p-4">
              <div className="flex h-10 items-center justify-between">
                <FieldLabel htmlFor="translationLocale">
                  {isEdit ? "Translate into" : "Translation (optional)"}
                </FieldLabel>
                <BaseFormSelect
                  className="w-48"
                  name="translationLocale"
                  control={control}
                  options={TRANSLATION_LANGUAGE_OPTIONS}
                />
              </div>
              <BaseFormRichTextField
                name="translationText"
                control={control}
                dir={translationDir}
                editable={isEdit || Boolean(watchedFileId)}
                placeholder="Leave empty — the key will have English only"
              />
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <PreviewSection
              keyLabel={isEdit ? undefined : previewKeyLabel}
              englishText={englishText}
              translationText={translationText}
              translationLocale={translationLocale}
            />
            <ChecksSection
              englishText={englishText}
              translationText={translationText}
            />
          </div>
        </BaseFormSection>
        )}
      </BaseForm>
    </BaseDialog>
  );
}
