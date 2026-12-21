import clsx from "clsx";
import Image from "next/image";
import coloured from "@/public/brand/lnf-pay-logo.png";
import white from "@/public/brand/lnf-pay-logo-white.png";
import { appConfig } from "@/shared/config/app.config";

const { name } = appConfig.brand;

/** White on the navy panels; on `surface` it follows the colour mode. */
export const BrandLogo = ({
  tone = "navy",
  className,
}: {
  tone?: "navy" | "surface";
  className?: string;
}) =>
  tone === "navy" ? (
    <Image
      src={white}
      alt={name}
      sizes="220px"
      loading="eager"
      className={className}
    />
  ) : (
    <>
      <Image
        src={coloured}
        alt={name}
        sizes="160px"
        className={clsx(className, "dark:hidden")}
      />
      <Image
        src={white}
        alt={name}
        sizes="160px"
        className={clsx(className, "not-dark:hidden")}
      />
    </>
  );
