import clsx from "clsx";
import type { ReactNode } from "react";
import { Empty, Failed, Loading } from "./states";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  right?: boolean;
};

type Props<T> = {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  empty: string;
  emptyHint?: string;
  /** Pass a React Query result to get loading, error and refresh states. */
  query?: {
    isPending: boolean;
    isError: boolean;
    isPlaceholderData?: boolean;
    error: unknown;
    refetch: () => unknown;
  };
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  emptyHint,
  query,
}: Props<T>) {
  if (query?.isPending) return <Loading />;
  if (query?.isError && !rows)
    return <Failed error={query.error} onRetry={() => void query.refetch()} />;
  if (!rows?.length) return <Empty title={empty} hint={emptyHint} />;
  return (
    <div
      className={clsx(
        "border-line overflow-x-auto rounded-md border transition-opacity",
        query?.isPlaceholderData && "opacity-50"
      )}
    >
      <table className="w-full min-w-[640px] border-collapse text-left text-[13px]">
        <thead className="bg-head text-[11px]">
          <tr>
            {columns.map(column => (
              <th
                key={column.header}
                scope="col"
                className={clsx(
                  "px-[17px] py-3.5 font-bold",
                  column.right && "text-right"
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr
              key={rowKey(row) || index}
              className="border-line border-t hover:bg-hover transition-colors"
            >
              {columns.map(column => (
                <td
                  key={column.header}
                  className={clsx(
                    "px-[17px] py-3.5",
                    column.right && "text-right whitespace-nowrap tabular-nums"
                  )}
                >
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Bold first line with a small grey second line. */
export const TwoLines = ({
  top,
  bottom,
}: {
  top: ReactNode;
  bottom?: ReactNode;
}) => (
  <>
    <div className="font-bold break-words">{top}</div>
    {bottom && <div className="text-muted mt-1.5 text-[11px]">{bottom}</div>}
  </>
);
