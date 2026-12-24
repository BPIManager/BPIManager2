import { Skeleton } from "@/components/ui/skeleton";

/** CardLead の読み込み中の表示。見出しと大きな数字の高さを揃え、読み込み後に下の図がずれないようにする */
export default function CardLeadSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-8.5 items-center">
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="flex items-end gap-2.5">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-7 w-28" />
      </div>
    </div>
  );
}
