import { LogIn } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import FileDropField from "@/components/ui/complex/form/file-drop-field";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import { useUser } from "@/contexts/users/UserContext";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Button } from "@/components/ui/button";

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

const PANEL_CN = "border-bpim-primary/40 hover:border-bpim-primary/70";

/** ログインしていなければ、選ぶ欄の代わりにログインのモーダルを開くボタンを出す */
function LoginPanel() {
  const { t } = useTranslation();
  const { isOpen, open, close } = useLoginDialog();
  return (
    <>
      <Button
        variant="unstyled"
        type="button"
        onClick={open}
        className={cn(PANEL_CN, "")}
        display={"flex"}
        fullWidth={true}
        cursor={"pointer"}
        direction={"column"}
        align={"center"}
        gap={"xl"}
        radius={"prominent"}
        borderWidth={2}
        borderStyle={"dashed"}
        background={"primary-faint"}
        paddingX={"3xl"}
        paddingY={"5xl"}
        textAlign={"center"}
        transition={"colors"}
        hoverBackground={"primary-soft"}
        focusRingWidth={2}
        focusRing={"primary"}
      >
        <Text
          width="14"
          className="grid h-14 place-items-center rounded-full bg-bpim-primary/15"
          variant="inherit"
          color="primary"
        >
          <LogIn className="h-6 w-6" aria-hidden />
        </Text>
        <Text variant="inherit" size="base" weight="black">
          {t("videoAnalysis.import.loginDesc")}
        </Text>
        <Text
          variant="inherit"
          as="span"
          className={cn(
            buttonVariants({ size: "lg" }),
            "pointer-events-none px-5",
          )}
        >
          {t("videoAnalysis.import.login")}
        </Text>
        <Text variant="supporting">{t("videoAnalysis.import.desc")}</Text>
      </Button>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </>
  );
}

function FilePanel({ onFile }: Props) {
  const { t } = useTranslation();
  return (
    <FileDropField
      label={t("videoAnalysis.import.title")}
      description={t("videoAnalysis.import.desc")}
      accept="video/*"
      onFile={onFile}
    />
  );
}
