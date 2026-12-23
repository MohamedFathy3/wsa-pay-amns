import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";
import { useCallback, useRef } from "react";
import { toast } from "sonner";
import { errorMessage } from "./api-error";

type Options<Input> = {
  mutationFn: (input: Input) => Promise<unknown>;
  /** Shown after the API confirms. */
  success: string;
  invalidate: readonly QueryKey[];
  /** Runs after the API confirms, before the refresh (e.g. to update the screen at once). */
  onSuccess?: (data: unknown, input: Input) => void;
};

/** Every write uses this: same toast, same refresh rules, never sent twice. */
export function useApiMutation<Input = void>({
  mutationFn,
  success,
  invalidate,
  onSuccess,
}: Options<Input>) {
  const client = useQueryClient();
  // `isPending` reaches the button one render late, so a fast double click
  // would send two requests. The ref blocks the second one immediately.
  const locked = useRef(false);
  const mutation = useMutation<unknown, Error, Input>({
    mutationFn,
    retry: false,
    onSuccess: (data, input) => {
      onSuccess?.(data, input);
      toast.success(success);
    },
    onError: error => {
      toast.error(errorMessage(error));
    },
    onSettled: () => {
      // Released after the screen has reacted, e.g. closed its dialog.
      setTimeout(() => (locked.current = false), 100);
      // Also after an error: a lost response may still have been saved.
      for (const queryKey of invalidate)
        void client.invalidateQueries({ queryKey });
    },
  });
  const send = mutation.mutate;
  const mutate = useCallback(
    (...args: Parameters<typeof send>) => {
      if (locked.current) return;
      locked.current = true;
      send(...args);
    },
    [send]
  );
  return { ...mutation, mutate } as typeof mutation;
}
