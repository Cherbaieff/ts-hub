import {
  QueryClient,
  QueryCache,
  MutationCache,
  type QueryMeta,
  type MutationMeta,
} from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";

const extractServerErrorMessage = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined;

  const data = error.response?.data as
    | { message?: string | string[] }
    | undefined;

  if (Array.isArray(data?.message)) return data.message.join(", ");
  return data?.message;
};

const resolveErrorMessage = (
  meta: QueryMeta | MutationMeta | undefined,
  error?: unknown,
) =>
  (meta?.errorMessage as string | undefined) ??
  extractServerErrorMessage(error) ??
  "Something went wrong";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error, query) => {
      if (query.meta?.errorMessage) {
        toast.error(resolveErrorMessage(query.meta));
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      toast.error(resolveErrorMessage(mutation.meta, error));
    },
  }),
});
