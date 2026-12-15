import type { ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import AlphaNotice from "../AlphaNotice";
import ImportPanel from "../ImportPanel";
import PrivacyNote from "../StatsConsent";
import HeroAnimation from "./HeroAnimation";
import LoopVideo from "./LoopVideo";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Grid, Inline } from "@/components/ui/complex/layout/layout";

const MEDIA = "/videoAnalysis/intro";

/** できること。素材は実際に書き出した動画・結果画面から、同じ 4:3 で切り出したもの */
const FEATURES = [
  {
    key: "marks",
    video: { src: `${MEDIA}/lanes.mp4`, poster: `${MEDIA}/lanes.webp` },
  },
  {
    key: "stats",
    video: { src: `${MEDIA}/stats.mp4`, poster: `${MEDIA}/stats.webp` },
  },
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
function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <Grid asChild gap="3xl">
      <section
        aria-labelledby={id}
        className="border-t border-bpim-border pt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12"
      >
        <Stack gap="lg" minWidth="0">
          <Text
            variant="inherit"
            as="span"
            width="8"
            className="h-1 rounded-full bg-bpim-primary"
            aria-hidden
          />
          <Text
            id={id}
            as="h2"
            variant="inherit"
            size="2xl"
            weight="black"
            wrap="words"
            xlSize="3xl"
          >
            {title}
          </Text>
          <Text as="p" variant="muted">
            {lead}
          </Text>
        </Stack>
        <div className="min-w-0">{children}</div>
      </section>
    </Grid>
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
    <Stack asChild gap="8xl">
      <div className="pb-8">
        <Grid asChild align="center" gap="4xl">
          <section
            aria-labelledby="va-intro-head"
            className="lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
          >
            <Stack gap="3xl" minWidth="0">
              <Stack gap="lg">
                <Text
                  id="va-intro-head"
                  as="h2"
                  variant="inherit"
                  size="2xl"
                  weight="black"
                  wrap="words"
                  xlSize="3xl"
                >
                  {t("videoAnalysis.intro.head")}
                </Text>
                <Text as="p" variant="muted">
                  {t("videoAnalysis.intro.lead")}
                </Text>
              </Stack>
              <ImportPanel onFile={onFile} />
              <PrivacyNote />
            </Stack>
            <HeroAnimation />
          </section>
        </Grid>

        <Section
          id="va-intro-features"
          title={t("videoAnalysis.intro.features")}
          lead={t("videoAnalysis.intro.featuresLead")}
        >
          <Stack asChild gap="3xl">
            <ul>
              {FEATURES.map((f) => {
                const title = t(
                  key(`videoAnalysis.intro.feature.${f.key}.title`),
                );
                return (
                  <Inline key={f.key} asChild align="center" gap="2xl">
                    <li className="group min-w-0">
                      {"video" in f ? (
                        <LoopVideo
                          {...f.video}
                          label={title}
                          width={4}
                          height={3}
                          className={`w-40 shrink-0 sm:w-48 ${GRAY}`}
                        />
                      ) : (
                        <div
                          className={`aspect-4/3 w-40 shrink-0 overflow-hidden rounded-xl border border-bpim-border bg-bpim-bg sm:w-48 ${GRAY}`}
                        >
                          {/* 実際の結果画面（判定の推移・譜面の上に判定を示す部分）のスクリーンショット */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={f.image}
                            width={560}
                            height={420}
                            alt={title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      )}
                      <Stack gap="sm" minWidth="0">
                        <Text variant="inherit" size="base" weight="bold">
                          {title}
                        </Text>
                        <Text variant="muted">
                          {t(key(`videoAnalysis.intro.feature.${f.key}.desc`))}
                        </Text>
                      </Stack>
                    </li>
                  </Inline>
                );
              })}
            </ul>
          </Stack>
        </Section>

        <Section
          id="va-intro-steps"
          title={t("videoAnalysis.intro.steps")}
          lead={t("videoAnalysis.intro.stepsLead")}
        >
          <Grid asChild gap="3xl" mdColumns={3}>
            <ol>
              {STEPS.map((s, i) => (
                <Stack key={s} asChild gap="lg">
                  <li>
                    <Text
                      variant="inherit"
                      size="3xl"
                      weight="black"
                      color="primary"
                      family="mono"
                      tabular
                    >
                      {i + 1}
                    </Text>
                    <Stack gap="sm">
                      <Text variant="inherit" size="base" weight="bold">
                        {t(key(`videoAnalysis.intro.step.${s}.title`))}
                      </Text>
                      <Text variant="muted">
                        {t(key(`videoAnalysis.intro.step.${s}.desc`))}
                      </Text>
                    </Stack>
                  </li>
                </Stack>
              ))}
            </ol>
          </Grid>
        </Section>

        <Section
          id="va-intro-req"
          title={t("videoAnalysis.intro.requirements")}
          lead={t("videoAnalysis.intro.requirementsLead")}
        >
          <Grid mdTemplateColumns="video-two-three" gap="4xl" align="center">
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
              <figcaption className="text-xs text-bpim-muted">
                {t("videoAnalysis.intro.judgeCaption")}
              </figcaption>
            </figure>
            <Stack asChild gap="xl">
              <ul className="min-w-0">
                {REQUIREMENTS.map((r) => (
                  <Inline key={r} asChild align="start" gap="lg">
                    <li className="text-sm">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-bpim-success"
                        aria-hidden
                      />
                      <span>{t(key(`videoAnalysis.intro.req.${r}`))}</span>
                    </li>
                  </Inline>
                ))}
              </ul>
            </Stack>
          </Grid>
        </Section>

        <Section
          id="va-intro-limits"
          title={t("videoAnalysis.limits.title")}
          lead={t("videoAnalysis.limits.lead")}
        >
          <Grid asChild gap="3xl" mdColumns={2}>
            <ul>
              {LIMITS.map((l) => (
                <Inline key={l} asChild align="start" gap="lg">
                  <li>
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-bpim-muted"
                      aria-hidden
                    />
                    <Stack gap="sm" minWidth="0">
                      <Text variant="inherit" size="base" weight="bold">
                        {t(key(`videoAnalysis.limits.${l}.title`))}
                      </Text>
                      <Text variant="muted">
                        {t(key(`videoAnalysis.limits.${l}.desc`))}
                      </Text>
                    </Stack>
                  </li>
                </Inline>
              ))}
            </ul>
          </Grid>
        </Section>

        <AlphaNotice />
      </div>
    </Stack>
  );
}
