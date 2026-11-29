import { useCallback, useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import {
  addTranslationSchema,
  createKeySchema,
  type TranslationKeyFormValues,
} from "./schema";
import { pathSegmentFromEnglishText } from "./pathFromText";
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
import type { TranslationKeyResponseDto } from "@/api/generated/models";
import { PreviewSection } from "./PreviewSection";
import { ChecksSection } from "./ChecksSection";
import { KeyPathHelpTooltip } from "./KeyPathHelpTooltip";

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

function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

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
  const translationLocale = useWatch({ control, name: "translationLocale" });
  const translationDir = translationLocale === "ar-SA" ? "rtl" : "ltr";
  const englishText = useWatch({ control, name: "englishText" });
  const translationText = useWatch({ control, name: "translationText" }) ?? "";
  const watchedFileId = useWatch({ control, name: "translationFileId" });
  const relevantFileId = editKey
    ? editKey.translationFileId
    : Number(watchedFileId);

  useEffect(() => {
    if (!isModalOpen) return;
    setCreatedKeyId(null);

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

  const { mutateAsync: createKey } = useCreateTranslationKey();
  const { mutateAsync: createValue } = useCreateTranslationValue(relevantFileId);
  const { mutateAsync: updateValue } = useUpdateTranslationValue(relevantFileId);

  const applyKeyCreationError = useCallback(
    (error: unknown) => {
      const status = getStatus(error);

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
      const status = getStatus(error);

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

      let keyId = createdKeyId;

      if (keyId === null) {
        const path = data.sameAsEnglish
          ? [pathSegmentFromEnglishText(data.englishText)]
          : (data.keyPath ?? "")
              .split(".")
              .map((segment) => segment.trim())
              .filter(Boolean);

        try {
          const created = await createKey({
            translationFileId: Number(data.translationFileId),
            data: { path, text: data.englishText },
          });
          keyId = created.id;
          setCreatedKeyId(created.id);
        } catch (error) {
          applyKeyCreationError(error);
          return;
        }
      }

      if ((data.translationText ?? "").trim().length > 0) {
        try {
          await createValue({
            translationKeyId: keyId,
            data: {
              text: data.translationText ?? "",
              locale: data.translationLocale,
            },
          });
        } catch (error) {
          applyValueError(error);
          return;
        }
      }

      handleOpenChange(false);
    },
    [
      isEdit,
      editKey,
      createdKeyId,
      createKey,
      createValue,
      updateValue,
      applyKeyCreationError,
      applyValueError,
      handleOpenChange,
    ],
  );

  const fileOptions: BaseFormSelectOption[] =
    files?.map((candidate) => ({
      value: String(candidate.id),
      label: candidate.namespace,
    })) ?? [];

  const hasNoFiles = !isEdit && (files?.length ?? 0) === 0;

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
          isDisabled={!isValid}
        />
      }
      cancelButton={<BaseButton label="Cancel" size="lg" variant="secondary" />}
    >
      <BaseForm id="translation-key-form" onSubmit={handleSubmit(onSubmit)}>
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
      </BaseForm>
    </BaseDialog>
  );
}
