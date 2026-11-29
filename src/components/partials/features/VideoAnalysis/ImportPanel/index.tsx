import { useState } from "react";
import { FileVideo } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";

type Props = { onFile: (file: File) => void };

/** プレー動画を選ぶ（ファイル選択か、ドロップ） */
export default function ImportPanel({ onFile }: Props) {
  const { t } = useTranslation();
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-bpim-border bg-bpim-surface p-10 text-center transition-colors focus-within:border-bpim-primary",
        over && "border-bpim-primary bg-bpim-primary/10",
      )}
    >
      <FileVideo className="h-6 w-6 text-bpim-muted" aria-hidden />
      <div className="flex flex-col gap-1">
        <span className="text-sm font-bold">{t("videoAnalysis.import.title")}</span>
        <span className="text-xs text-bpim-muted">{t("videoAnalysis.import.desc")}</span>
      </div>
      <input type="file" accept="video/*" className="sr-only" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
    </label>
  );
}
