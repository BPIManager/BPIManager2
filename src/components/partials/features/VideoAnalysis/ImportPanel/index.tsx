import { useState } from "react";
import { LogIn, Upload } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import { useUser } from "@/contexts/users/UserContext";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";

type Props = { onFile: (file: File) => void };

/**
 * プレー動画を選ぶ（ファイル選択か、ドロップ）。欄全体がファイル選択になる。
 * 動画分析はログインが要るので、ログインしていなければ欄全体をログインのボタンにする
 */
export default function ImportPanel({ onFile }: Props) {
  const { fbUser } = useUser();
  if (!fbUser) return <LoginPanel />;
  return <FilePanel onFile={onFile} />;
}

const PANEL_CN =
  "flex w-full cursor-pointer flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-bpim-primary/40 bg-bpim-primary/5 px-6 py-10 text-center transition-colors hover:border-bpim-primary/70 hover:bg-bpim-primary/10";

/** ログインしていなければ、選ぶ欄の代わりにログインのモーダルを開くボタンを出す */
function LoginPanel() {
  const { t } = useTranslation();
  const { isOpen, open, close } = useLoginDialog();
  return (
    <>
      <button
        type="button"
        onClick={open}
        className={cn(
          PANEL_CN,
          "focus-visible:ring-2 focus-visible:ring-bpim-primary focus-visible:outline-none",
        )}
      >
        <span className="grid h-14 w-14 place-items-center rounded-full bg-bpim-primary/15 text-bpim-primary">
          <LogIn className="h-6 w-6" aria-hidden />
        </span>
        <span className="text-base font-black">
          {t("videoAnalysis.import.loginDesc")}
        </span>
        <span
          className={cn(
            buttonVariants({ size: "lg" }),
            "pointer-events-none px-5",
          )}
        >
          {t("videoAnalysis.import.login")}
        </span>
        <span className="text-xs text-bpim-muted">
          {t("videoAnalysis.import.desc")}
        </span>
      </button>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </>
  );
}

function FilePanel({ onFile }: Props) {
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
        PANEL_CN,
        "focus-within:ring-2 focus-within:ring-bpim-primary",
        over && "border-bpim-primary bg-bpim-primary/15",
      )}
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-bpim-primary/15 text-bpim-primary">
        <Upload className="h-6 w-6" aria-hidden />
      </span>
      <span className="text-base font-black">
        {t("videoAnalysis.import.drop")}
      </span>
      <span
        className={cn(
          buttonVariants({ size: "lg" }),
          "pointer-events-none px-5",
        )}
      >
        {t("videoAnalysis.import.title")}
      </span>
      <span className="text-xs text-bpim-muted">
        {t("videoAnalysis.import.desc")}
      </span>
      <input
        type="file"
        accept="video/*"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
    </label>
  );
}
