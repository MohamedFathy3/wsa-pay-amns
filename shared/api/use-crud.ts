import { useQuery, type QueryKey } from "@tanstack/react-query";
import type { z } from "zod";
import { pagedQuery } from "@/shared/providers/query-provider";
import type { CrudService } from "./base-service";
import { useApiMutation } from "./use-api-mutation";

/** List and write hooks for any CrudService. */
export function useCrud<
  Model,
  Create extends z.ZodType,
  Update extends z.ZodType,
>(
  service: CrudService<Model, Create, Update>,
  key: QueryKey,
  { page, deleted }: { page: number; deleted: boolean }
) {
  const invalidate = [key];
  return {
    list: useQuery({
      queryKey: [...key, "page", page, deleted],
      queryFn: () => service.page({ deleted }, page),
      ...pagedQuery,
    }),
    create: useApiMutation({
      mutationFn: (input: z.input<Create>) => service.create(input),
      success: "Record created.",
      invalidate,
    }),
    update: useApiMutation({
      mutationFn: ({ id, input }: { id: string; input: z.input<Update> }) =>
        service.update(id, input),
      success: "Changes saved.",
      invalidate,
    }),
    remove: useApiMutation({
      mutationFn: (id: string) => service.remove(id),
      success: "Record deleted.",
      invalidate,
    }),
    restore: useApiMutation({
      mutationFn: (id: string) => service.restore(id),
      success: "Record restored.",
      invalidate,
    }),
    forceRemove: useApiMutation({
      mutationFn: (id: string) => service.forceRemove(id),
      success: "Record permanently deleted.",
      invalidate,
    }),
  };
}
