import { useState, type ReactNode } from "react";
import { Bookmark, Camera, Check, Copy, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import GuideAccordion, {
  GuideScroller,
} from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { iidxUrl } from "@/constants/iidx/eamusementUrls";
import {
  ANDROID_APP_SOURCE_URL,
  ANDROID_APP_URL,
} from "@/constants/site/androidApp";
import {
  BOOKMARKLET_CODE,
  BOOKMARKLET_SOURCE_URL,
} from "@/constants/site/bookmarklet";
import {
  BPIM2_CAMERA_SOURCE_URL,
  BPIM2_CAMERA_URL,
} from "@/constants/site/camera";
import { useTranslation } from "@/hooks/common/useTranslation";

const EXTERNAL = { target: "_blank", rel: "noopener noreferrer" } as const;

/** インポート画面以外の登録方法 3 つの手順 */
const RegisterGuides = () => {
  const { t } = useTranslation();
  // この面はログイン後にブラウザでだけ描く
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  const site = (
    <TextLink variant="inline" href={iidxUrl} {...EXTERNAL}>
      {t("import.instruction.iidxSiteLink")}
    </TextLink>
  );
  const bookmarkletSteps = isMobile
    ? [
        t("intro.guides.copyStep"),
        t("import.bookmarklet.mobile.step2"),
        <>
          {t("import.bookmarklet.mobile.step3.prefix")}
          {site}
          {t("import.bookmarklet.mobile.step3.suffix")}
        </>,
        t("intro.guides.backStep"),
      ]
    : [
        t("intro.guides.dragStep"),
        <>
          {t("import.bookmarklet.desktop.step2.prefix")}
          {site}
          {t("import.bookmarklet.desktop.step2.suffix")}
        </>,
        t("import.bookmarklet.desktop.step3"),
        t("intro.guides.backStep"),
      ];

  return (
    <GuideScroller>
      <GuideAccordion
        value="bookmarklet"
        icon={Bookmark}
        title={t("import.bookmarklet.accordionTitle")}
        description={t("import.bookmarklet.summary")}
      >
        {isMobile ? <CopyCodeButton /> : <DragCodeButton />}
        <StepList steps={bookmarkletSteps} />
        <Caution source={BOOKMARKLET_SOURCE_URL}>
          {t("import.bookmarklet.warning.main")}
        </Caution>
      </GuideAccordion>
      <GuideAccordion
        value="android-app"
        icon={Smartphone}
        title={t("import.android.accordionTitle")}
        description={t("import.android.summary")}
      >
        <Button variant="soft" size="cta" asChild>
          <a href={ANDROID_APP_URL} {...EXTERNAL}>
            <Smartphone aria-hidden />
            {t("import.android.downloadButton")}
          </a>
        </Button>
        <StepList
          steps={[
            t("intro.guides.appStep"),
            t("import.android.step2"),
            t("import.android.step3"),
          ]}
        />
        <Caution source={ANDROID_APP_SOURCE_URL}>
          {t("import.android.warning.main")}
        </Caution>
      </GuideAccordion>
      <GuideAccordion
        value="camera-app"
        icon={Camera}
        title={t("import.camera.accordionTitle")}
        description={t("import.camera.summary")}
      >
        <Button variant="soft" size="cta" asChild>
          <a href={BPIM2_CAMERA_URL} {...EXTERNAL}>
            <Camera aria-hidden />
            {t("import.camera.openButton")}
          </a>
        </Button>
        <StepList
          steps={[
            t("intro.guides.cameraStep"),
            t("import.camera.step2"),
            t("import.camera.step3"),
          ]}
        />
        <Caution source={BPIM2_CAMERA_SOURCE_URL}>
          {t("intro.guides.cameraNote")}
        </Caution>
      </GuideAccordion>
    </GuideScroller>
  );
};

const Caution = ({
  source,
  children,
}: {
  source: string;
  children: ReactNode;
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" align="start" gap={1}>
      <Text as="p" textStyle="body" prose tone="muted">
        {children}
      </Text>
      <TextLink variant="inline" textStyle="body" href={source} {...EXTERNAL}>
        {t("intro.guides.source")}
      </TextLink>
    </Flex>
  );
};

const CopyCodeButton = () => {
  const { t } = useTranslation();
  const [isCopied, setIsCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BOOKMARKLET_CODE);
      setIsCopied(true);
    } catch {
      setIsCopied(false);
    }
  };
  return (
    <Button variant="soft" size="cta" onClick={copy}>
      {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {t(isCopied ? "intro.guides.copied" : "intro.guides.copyCode")}
    </Button>
  );
};

const DragCodeButton = () => {
  const { t } = useTranslation();
  return (
    <Button variant="soft" size="cta" asChild>
      {/* React は javascript: の href を消すので、要素に直接入れる */}
      <a
        ref={(el) => el?.setAttribute("href", BOOKMARKLET_CODE)}
        draggable
        onClick={(e) => e.preventDefault()}
      >
        <Bookmark aria-hidden />
        {t("intro.guides.dragButton")}
      </a>
    </Button>
  );
};

export default RegisterGuides;
