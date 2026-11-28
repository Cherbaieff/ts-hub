import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import type { TranslationKeyResponseDto } from "@/api/generated/models";

export const useHighlightedTranslationKey = (
  keys: TranslationKeyResponseDto[] | undefined,
  isReady: boolean,
) => {
  const [searchParams] = useSearchParams();
  const targetKeyId = Number(searchParams.get("keyId")) || null;
  const handledKeyIdRef = useRef<number | null>(null);

  const existsOnPage =
    targetKeyId !== null &&
    (keys?.some((key) => key.id === targetKeyId) ?? false);

  useEffect(() => {
    if (targetKeyId === null || !isReady) return;
    if (handledKeyIdRef.current === targetKeyId) return;
    handledKeyIdRef.current = targetKeyId;

    if (!existsOnPage) {
      toast.error("Ключ не найден на этой странице");
      return;
    }

    document
      .querySelector(`[data-row-id="${targetKeyId}"]`)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [targetKeyId, isReady, existsOnPage]);

  return isReady && existsOnPage ? targetKeyId : null;
};
