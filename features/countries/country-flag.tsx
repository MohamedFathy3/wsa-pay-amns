"use client";

import { useState } from "react";

/**
 * Country flag: the image uploaded in the API (`flag`) first, then the
 * standard flag for the ISO code, then the code itself.
 */
export function CountryFlag({
  flag,
  code,
  name,
}: {
  flag: string;
  code: string;
  name: string;
}) {
  const iso = /^[a-z]{2}$/i.test(code) ? code.toLowerCase() : "";
  const sources = [flag, iso && `https://flagcdn.com/w80/${iso}.png`].filter(
    Boolean
  );
  const [index, setIndex] = useState(0);
  const src = sources[index];

  if (!src)
    return (
      <span
        aria-hidden
        className="bg-canvas border-line text-muted grid h-6 w-9 shrink-0 place-items-center rounded-sm border text-[10px] font-bold"
      >
        {code || "—"}
      </span>
    );
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${name} flag`}
      loading="lazy"
      onError={() => setIndex(i => i + 1)}
      className="border-line h-6 w-9 shrink-0 rounded-sm border object-cover"
    />
  );
}
