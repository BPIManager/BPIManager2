import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const GROUPS = [
  { key: "how", rows: ["frame", "offset", "delta"], titled: true },
  { key: "accuracy", rows: ["average", "great", "pg"], titled: true },
  { key: "notes", rows: ["window", "chord", "fps"], titled: false },
] as const;

const key = (k: string) => k as TranslationKey;

/** ずれ（ms）が推定値であることと、その求め方・精度の目安 */
export default function TimingEstimateInfo() {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      size="lg"
      title={t("videoAnalysis.timingInfo.title")}
      description={t("videoAnalysis.timingInfo.desc")}
      trigger={
        <Button variant="ghost" size="sm">
          <Info aria-hidden />
          {t("videoAnalysis.timingInfo.open")}
        </Button>
      }
    >
      <Flex direction="col" gap={6}>
        {GROUPS.map((g) => (
          <Flex as="section" key={g.key} direction="col" gap={3}>
            <Text as="h3" fontSize="xs" fontWeight="bold" color="bpim-muted">
              {t(key(`videoAnalysis.timingInfo.${g.key}`))}
            </Text>
            {g.titled ? (
              <Flex as="ol" direction="col" gap={3}>
                {g.rows.map((r) => (
                  <Flex as="li" key={r} direction="col" gap={0.5}>
                    <Text fontSize="sm" fontWeight="bold">
                      {t(key(`videoAnalysis.timingInfo.${g.key}.${r}.title`))}
                    </Text>
                    <Text fontSize="xs" color="bpim-muted">
                      {t(key(`videoAnalysis.timingInfo.${g.key}.${r}.desc`))}
                    </Text>
                  </Flex>
                ))}
              </Flex>
            ) : (
              <Flex
                as="ul"
                listStyle="disc"
                direction="col"
                gap={1.5}
                pl={4}
                fontSize="xs"
                color="bpim-muted"
              >
                {g.rows.map((r) => (
                  <li key={r}>
                    {t(key(`videoAnalysis.timingInfo.${g.key}.${r}`))}
                  </li>
                ))}
              </Flex>
            )}
          </Flex>
        ))}
      </Flex>
    </ResponsiveSheet>
  );
}
