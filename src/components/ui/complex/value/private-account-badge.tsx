import { Lock } from "lucide-react";

export default function PrivateAccountBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex" title={label}>
      <Lock role="img" aria-label={label} className="size-3.5 shrink-0 text-bpim-muted" />
    </span>
  );
}
