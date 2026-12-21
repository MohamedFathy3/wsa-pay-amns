export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Quotes every cell and neutralises spreadsheet formulas in text cells. */
export function toCsv(rows: (string | number)[][]): string {
  const cell = (value: string | number) => {
    const raw = String(value);
    const safe =
      typeof value === "string" && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return rows.map(row => row.map(cell).join(",")).join("\r\n");
}

export const downloadCsv = (rows: (string | number)[][], filename: string) =>
  downloadBlob(
    new Blob(["\uFEFF", toCsv(rows)], { type: "text/csv;charset=utf-8" }),
    filename
  );
