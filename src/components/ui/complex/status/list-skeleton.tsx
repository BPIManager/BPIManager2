import { Skeleton } from "@/components/ui/skeleton";

export default function ListSkeleton({ label, rows }: { label: string; rows: number }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden className="flex flex-col gap-2">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center justify-between gap-3 rounded-lg border border-bpim-border p-3">
            <div className="flex grow flex-col gap-2">
              <Skeleton className="h-3 w-2/3 motion-reduce:animate-none" />
              <Skeleton className="h-2 w-1/3 motion-reduce:animate-none" />
            </div>
            <Skeleton className="h-4 w-12 motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  );
}
