import {
  QueryClient,
  QueryCache,
  MutationCache,
  type QueryMeta,
  type MutationMeta,
} from "@tanstack/react-query";
import { toast } from "sonner";

const resolveErrorMessage = (meta: QueryMeta | MutationMeta | undefined) =>
  (meta?.errorMessage as string | undefined) ?? "Something went wrong";

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (_error, query) => {
      if (query.meta?.errorMessage) {
        toast.error(resolveErrorMessage(query.meta));
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (_error, _variables, _context, mutation) => {
      toast.error(resolveErrorMessage(mutation.meta));
    },
  }),
});
