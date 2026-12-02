import { usePublicationControllerGetUnpublishedChanges } from "@/api/generated/endpoints";

export const useUnpublishedChanges = (
  slug: string,
  namespace: string,
  enabled: boolean,
) => {
  return usePublicationControllerGetUnpublishedChanges(slug, namespace, {
    query: {
      enabled,
      meta: { errorMessage: "Something went wrong loading changes" },
    },
  });
};
