import type { ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import AlphaNotice from "../AlphaNotice";
import ImportPanel from "../ImportPanel";
import PrivacyNote from "../StatsConsent";
import HeroAnimation from "./HeroAnimation";
import LoopVideo from "./LoopVideo";

const MEDIA = "/videoAnalysis/intro";

/** できること。素材は実際に書き出した動画・結果画面から、同じ 4:3 で切り出したもの */
const FEATURES = [
  { key: "marks", video: { src: `${MEDIA}/lanes.mp4`, poster: `${MEDIA}/lanes.webp` } },
  { key: "stats", video: { src: `${MEDIA}/stats.mp4`, poster: `${MEDIA}/stats.webp` } },
  { key: "timeline", image: `${MEDIA}/timeline.webp` },
  { key: "chart", image: `${MEDIA}/result.webp` },
] as const;

/** 実際の画面は白黒で小さく置き、指を載せたときだけ元の色に戻す */
const GRAY =
  "grayscale opacity-80 transition-[filter,opacity] duration-200 group-hover:grayscale-0 group-hover:opacity-100 motion-reduce:transition-none";

const STEPS = ["choose", "side", "export"] as const;

/** 使える動画の条件 */
const REQUIREMENTS = ["sp", "judge", "quality", "options", "title"] as const;

/** 判定を画面の数字から推定していることによる、仕組み上の限界 */
const LIMITS = ["frame", "pg", "chord", "miss"] as const;

const key = (k: string) => k as TranslationKey;

/** 見出しと 1 行の説明を左に、中身を右に置くセクション（狭い画面では縦に積む） */
function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-bpim-border pt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <span className="h-1 w-8 rounded-full bg-bpim-primary" aria-hidden />
        <h2 id={id} className="text-2xl font-black text-balance wrap-break-word xl:text-3xl">
          {title}
        </h2>
        <p className="text-sm text-bpim-muted">{lead}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

type Props = { onFile: (file: File) => void };

/**
 * 動画を読み込む前の画面。最初の画面に「動画を選ぶ欄」と解析のイメージを置き、
 * その下に、できること・使い方・使える動画・仕組み上の限界・α版の注意を並べる
 */
export default function Intro({ onFile }: Props) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-16 pb-8">
      <section
        aria-labelledby="va-intro-head"
        className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3">
            <h2 id="va-intro-head" className="text-2xl font-black text-balance wrap-break-word xl:text-3xl">
              {t("videoAnalysis.intro.head")}
            </h2>
            <p className="text-sm text-bpim-muted">{t("videoAnalysis.intro.lead")}</p>
          </div>
          <ImportPanel onFile={onFile} />
          <PrivacyNote />
        </div>
        <HeroAnimation />
      </section>

      <Section
        id="va-intro-features"
        title={t("videoAnalysis.intro.features")}
        lead={t("videoAnalysis.intro.featuresLead")}
      >
        <ul className="flex flex-col gap-6">
          {FEATURES.map((f) => {
            const title = t(key(`videoAnalysis.intro.feature.${f.key}.title`));
            return (
              <li key={f.key} className="group flex min-w-0 items-center gap-5">
                {"video" in f ? (
                  <LoopVideo {...f.video} label={title} width={4} height={3} className={`w-40 shrink-0 sm:w-48 ${GRAY}`} />
                ) : (
                  <div className={`aspect-4/3 w-40 shrink-0 overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg sm:w-48 ${GRAY}`}>
                    {/* 実際の結果画面（判定の推移・譜面の上に判定を示す部分）のスクリーンショット */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.image} width={560} height={420} alt={title} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-1.5">
                  <span className="text-base font-bold">{title}</span>
                  <span className="text-sm text-bpim-muted">{t(key(`videoAnalysis.intro.feature.${f.key}.desc`))}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="va-intro-steps" title={t("videoAnalysis.intro.steps")} lead={t("videoAnalysis.intro.stepsLead")}>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-col gap-3">
              <span className="font-mono text-3xl font-black text-bpim-primary tabular-nums">{i + 1}</span>
              <div className="flex flex-col gap-1.5">
                <span className="text-base font-bold">{t(key(`videoAnalysis.intro.step.${s}.title`))}</span>
                <span className="text-sm text-bpim-muted">{t(key(`videoAnalysis.intro.step.${s}.desc`))}</span>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="va-intro-req"
        title={t("videoAnalysis.intro.requirements")}
        lead={t("videoAnalysis.intro.requirementsLead")}
      >
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <figure className="group flex min-w-0 flex-col gap-3">
            <div className="overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg px-6 py-5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${MEDIA}/judge-panel.webp`}
                width={300}
                height={140}
                alt={t("videoAnalysis.intro.judgeAlt")}
                loading="lazy"
                className={`mx-auto h-auto w-full max-w-72 ${GRAY}`}
              />
            </div>
            <figcaption className="text-xs text-bpim-muted">{t("videoAnalysis.intro.judgeCaption")}</figcaption>
          </figure>
          <ul className="flex min-w-0 flex-col gap-4">
            {REQUIREMENTS.map((r) => (
              <li key={r} className="flex items-start gap-3 text-sm">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-bpim-success" aria-hidden />
                <span>{t(key(`videoAnalysis.intro.req.${r}`))}</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="va-intro-limits" title={t("videoAnalysis.limits.title")} lead={t("videoAnalysis.limits.lead")}>
        <ul className="grid gap-6 md:grid-cols-2">
          {LIMITS.map((l) => (
            <li key={l} className="flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-bpim-muted" aria-hidden />
              <div className="flex min-w-0 flex-col gap-1.5">
                <span className="text-base font-bold">{t(key(`videoAnalysis.limits.${l}.title`))}</span>
                <span className="text-sm text-bpim-muted">{t(key(`videoAnalysis.limits.${l}.desc`))}</span>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <AlphaNotice />
    </div>
  );
}
