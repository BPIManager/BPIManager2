import { useEffect, useRef } from "react";
import Head from "next/head";
import { Meta } from "@/components/partials/common/PageChrome/Head";
import { useTranslation } from "@/hooks/common/useTranslation";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { SITE_URL } from "@/constants/site/url";
import { startBackdrop } from "@/lib/landing/backdrop";
import type { Locale } from "@/lib/i18n/translations";
import LandingHeader from "./LandingHeader";
import Scene from "./Scene";
import BpiSection from "./BpiSection";
import FeatureRail from "./FeatureRail";
import SharingSection from "./SharingSection";
import AiSection from "./AiSection";
import Closing from "./Closing";
import base from "./base.module.css";

/** 表示言語ごとに足す書体。英数字の Inter は共通で読み込む */
const FONTS: Record<Locale, string[]> = {
  ja: ["Noto+Sans+JP:wght@400;700", "Zen+Kaku+Gothic+New:wght@900"],
  en: [],
  "zh-TW": ["Noto+Sans+TC:wght@400;700;900"],
  ko: ["Noto+Sans+KR:wght@400;700;900"],
};
const fontUrl = (locale: Locale) => {
  const families = ["Inter:wght@400;500;700;800;900", ...FONTS[locale]];
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join("&")}&display=swap`;
};

const Backdrop = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) return startBackdrop(ref.current);
  }, []);
  return <canvas ref={ref} className={base.backdrop} aria-hidden="true" />;
};

/** ログイン前のトップページ */
export default function LoginPage() {
  const { t, locale } = useTranslation();

  return (
    <div className={base.root} lang={locale}>
      <Meta
        title=""
        description={t("login.subTitle")}
        ogImage={`${SITE_URL}${API_V2_PREFIX}/site/ogp-sample`}
      />
      <Head>
        {/* このページだけで使う書体なので、_document には置かない */}
        <link key="landing-font" rel="stylesheet" href={fontUrl(locale)} />
      </Head>
      <Backdrop />
      <LandingHeader />
      <Scene />
      <BpiSection />
      <FeatureRail />
      <SharingSection />
      <AiSection />
      <Closing />
    </div>
  );
}
