import { useState } from "react";
import { LogIn, Upload } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import { useUser } from "@/contexts/users/UserContext";
import { useLoginDialog } from "@/hooks/common/useLoginDialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
      <TextLink
        variant="quiet"
        as="button"
        type="button"
        onClick={open}
        className={PANEL_CN}
      >
        <Swatch
          display="grid"
          paint="primarySoft"
          as="span"
          h={14}
          w={14}
          placeItems="center"
          tone="primary"
        >
          <Box as={LogIn} h={6} w={6} aria-hidden />
        </Swatch>
        <Text textStyle="title">{t("videoAnalysis.import.loginDesc")}</Text>
        <Text
          pointerEvents="none"
          padX="lg"
          className={buttonVariants({ size: "lg" })}
        >
          {t("videoAnalysis.import.login")}
        </Text>
        <Text textStyle="body" tone="muted">
          {t("videoAnalysis.import.desc")}
        </Text>
      </TextLink>
      <LoginDialog isOpen={isOpen} onClose={close} />
    </>
  );
}

function FilePanel({ onFile }: Props) {
  const { t } = useTranslation();
  const [over, setOver] = useState(false);
  return (
    <Text
      as="label"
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
      borderColor={over ? "bpim-primary" : undefined}
      bg={over ? "bpim-primary/15" : undefined}
      _focusWithin={{ ring: 2, ringColor: "bpim-primary" }}
      className={PANEL_CN}
    >
      <Swatch
        display="grid"
        paint="primarySoft"
        as="span"
        h={14}
        w={14}
        placeItems="center"
        tone="primary"
      >
        <Box as={Upload} h={6} w={6} aria-hidden />
      </Swatch>
      <Text textStyle="title">{t("videoAnalysis.import.drop")}</Text>
      <Text
        pointerEvents="none"
        padX="lg"
        className={buttonVariants({ size: "lg" })}
      >
        {t("videoAnalysis.import.title")}
      </Text>
      <Text textStyle="body" tone="muted">
        {t("videoAnalysis.import.desc")}
      </Text>
      <Box asChild srOnly>
        <input
          type="file"
          accept="video/*"
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
      </Box>
    </Text>
  );
}
