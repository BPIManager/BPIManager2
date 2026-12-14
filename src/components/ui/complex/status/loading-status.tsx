import { LoaderCircle } from "lucide-react";

export default function LoadingStatus({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-bpim-muted">
      <LoaderCircle aria-hidden className="size-5 text-bpim-primary motion-safe:animate-spin" />
      {label}
    </p>
  );
}
