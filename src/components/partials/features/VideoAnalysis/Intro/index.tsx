import type { ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import AlphaNotice from "../AlphaNotice";
import ImportPanel from "../ImportPanel";
import PrivacyNote from "../StatsConsent";
import HeroAnimation from "./HeroAnimation";
import LoopVideo from "./LoopVideo";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Grid
      as="section"
      aria-labelledby={id}
      gap={{ base: 6, lg: 12 }}
      borderT
      borderColor="bpim-border"
      pt={10}
      cols={{ lg: "[minmax(0,4fr)_minmax(0,8fr)]" }}
    >
      <Flex minW={0} direction="col" gap={3}>
        <Text h={1} w={8} rounded="full" bg="bpim-primary" aria-hidden />
        <Text
          as="h2"
          id={id}
          fontSize={{ base: "2xl", xl: "3xl" }}
          fontWeight="black"
          textWrap="balance"
          overflowWrap="break-word"
        >
          {title}
        </Text>
        <Text as="p" fontSize="sm" color="bpim-muted">
          {lead}
        </Text>
      </Flex>
      <Box minW={0}>{children}</Box>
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
    <Flex direction="col" gap={16} pb={8}>
      <Grid
        as="section"
        aria-labelledby="va-intro-head"
        align="center"
        gap={{ base: 8, lg: 12 }}
        cols={{ lg: "[minmax(0,5fr)_minmax(0,7fr)]" }}
      >
        <Flex minW={0} direction="col" gap={6}>
          <Flex direction="col" gap={3}>
            <Text
              as="h2"
              id="va-intro-head"
              fontSize={{ base: "2xl", xl: "3xl" }}
              fontWeight="black"
              textWrap="balance"
              overflowWrap="break-word"
            >
              {t("videoAnalysis.intro.head")}
            </Text>
            <Text as="p" fontSize="sm" color="bpim-muted">
              {t("videoAnalysis.intro.lead")}
            </Text>
          </Flex>
          <ImportPanel onFile={onFile} />
          <PrivacyNote />
        </Flex>
        <HeroAnimation />
      </Grid>

      <Section
        id="va-intro-features"
        title={t("videoAnalysis.intro.features")}
        lead={t("videoAnalysis.intro.featuresLead")}
      >
        <Flex as="ul" direction="col" gap={6}>
          {FEATURES.map((f) => {
            const title = t(key(`videoAnalysis.intro.feature.${f.key}.title`));
            return (
              <Flex as="li" key={f.key} group minW={0} align="center" gap={5}>
                {"video" in f ? (
                  <Box asChild w={{ base: 40, sm: 48 }} shrink={0}>
                    <LoopVideo
                      {...f.video}
                      label={title}
                      width={4}
                      height={3}
                      className={GRAY}
                    />
                  </Box>
                ) : (
                  <Box
                    aspect="4/3"
                    w={{ base: 40, sm: 48 }}
                    shrink={0}
                    overflow="hidden"
                    rounded="xl"
                    border
                    borderColor="bpim-border"
                    bg="bpim-bg"
                    className={GRAY}
                  >
                    {/* 実際の結果画面（判定の推移・譜面の上に判定を示す部分）のスクリーンショット */}
                    <Box asChild h="full" w="full" objectFit="cover">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={f.image}
                        width={560}
                        height={420}
                        alt={title}
                        loading="lazy"
                      />
                    </Box>
                  </Box>
                )}
                <Flex minW={0} direction="col" gap={1.5}>
                  <Text fontSize="base" fontWeight="bold">
                    {title}
                  </Text>
                  <Text fontSize="sm" color="bpim-muted">
                    {t(key(`videoAnalysis.intro.feature.${f.key}.desc`))}
                  </Text>
                </Flex>
              </Flex>
            );
          })}
        </Flex>
      </Section>

      <Section
        id="va-intro-steps"
        title={t("videoAnalysis.intro.steps")}
        lead={t("videoAnalysis.intro.stepsLead")}
      >
        <Grid as="ol" gap={6} cols={{ md: 3 }}>
          {STEPS.map((s, i) => (
            <Flex as="li" key={s} direction="col" gap={3}>
              <Text
                fontFamily="mono"
                fontSize="3xl"
                fontWeight="black"
                color="bpim-primary"
                tabularNums
              >
                {i + 1}
              </Text>
              <Flex direction="col" gap={1.5}>
                <Text fontSize="base" fontWeight="bold">
                  {t(key(`videoAnalysis.intro.step.${s}.title`))}
                </Text>
                <Text fontSize="sm" color="bpim-muted">
                  {t(key(`videoAnalysis.intro.step.${s}.desc`))}
                </Text>
              </Flex>
            </Flex>
          ))}
        </Grid>
      </Section>

      <Section
        id="va-intro-req"
        title={t("videoAnalysis.intro.requirements")}
        lead={t("videoAnalysis.intro.requirementsLead")}
      >
        <Grid
          align="center"
          gap={8}
          cols={{ md: "[minmax(0,2fr)_minmax(0,3fr)]" }}
        >
          <Flex as="figure" group minW={0} direction="col" gap={3}>
            <Box
              overflow="hidden"
              rounded="xl"
              border
              borderColor="bpim-border"
              bg="bpim-bg"
              px={6}
              py={5}
            >
              <Box asChild mx="auto" h="auto" w="full" maxW={72}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${MEDIA}/judge-panel.webp`}
                  width={300}
                  height={140}
                  alt={t("videoAnalysis.intro.judgeAlt")}
                  loading="lazy"
                  className={GRAY}
                />
              </Box>
            </Box>
            <Text as="figcaption" fontSize="xs" color="bpim-muted">
              {t("videoAnalysis.intro.judgeCaption")}
            </Text>
          </Flex>
          <Flex as="ul" minW={0} direction="col" gap={4}>
            {REQUIREMENTS.map((r) => (
              <Flex as="li" key={r} align="start" gap={3} fontSize="sm">
                <Box
                  as={Check}
                  mt={0.5}
                  h={4}
                  w={4}
                  shrink={0}
                  color="bpim-success"
                  aria-hidden
                />
                <span>{t(key(`videoAnalysis.intro.req.${r}`))}</span>
              </Flex>
            ))}
          </Flex>
        </Grid>
      </Section>

      <Section
        id="va-intro-limits"
        title={t("videoAnalysis.limits.title")}
        lead={t("videoAnalysis.limits.lead")}
      >
        <Grid as="ul" gap={6} cols={{ md: 2 }}>
          {LIMITS.map((l) => (
            <Flex as="li" key={l} align="start" gap={3}>
              <Box
                as={Info}
                mt={0.5}
                h={4}
                w={4}
                shrink={0}
                color="bpim-muted"
                aria-hidden
              />
              <Flex minW={0} direction="col" gap={1.5}>
                <Text fontSize="base" fontWeight="bold">
                  {t(key(`videoAnalysis.limits.${l}.title`))}
                </Text>
                <Text fontSize="sm" color="bpim-muted">
                  {t(key(`videoAnalysis.limits.${l}.desc`))}
                </Text>
              </Flex>
            </Flex>
          ))}
        </Grid>
      </Section>

      <AlphaNotice />
    </Flex>
  );
}
