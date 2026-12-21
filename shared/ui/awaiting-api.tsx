import { ServerCog } from "lucide-react";
import { Card } from "./card";

/** Honest placeholder for a screen whose backend endpoint does not exist yet. */
export const AwaitingApi = ({
  title,
  children,
}: {
  title: string;
  children: string;
}) => (
  <Card>
    <div className="mx-auto max-w-lg py-10 text-center">
      <ServerCog size={26} className="text-primary mx-auto mb-4" aria-hidden />
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-muted mt-2 leading-6">{children}</p>
    </div>
  </Card>
);
