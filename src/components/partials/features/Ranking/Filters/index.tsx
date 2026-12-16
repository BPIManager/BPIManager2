import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { JAPAN_PREFECTURES } from "@/constants/iidx/rankingPrefectures";
import { ARENA_RANK_ORDER } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface RankingFiltersProps {
  version: { value: string; onChange: (v: string) => void };
  category: {
    value: string;
    onChange: (c: string) => void;
    options: { value: string; label: string }[];
    /** 最新バージョン以外ではtotalBpi/songs以外の選択肢を隠す */
    isLatestVersion: boolean;
    /** topranker(県別保持数)のデータがあるバージョンのときだけ県別保持数の選択肢を出す */
    hasTopRankers: boolean;
  };
  /** 指定した場合のみエリア/アリーナクラスの絞り込み行を表示する(totalBpiカテゴリ専用) */
  areaArenaFilter?: {
    area: string;
    onAreaChange: (v: string) => void;
    arenaClass: string;
    onArenaClassChange: (v: string) => void;
  };
}

/**
 * ランキングのバージョン/カテゴリ選択と、totalBpiカテゴリ限定の
 * エリア/アリーナクラス絞り込みをまとめたフィルターUI。
 */
const RankingFilters = ({
  version,
  category,
  areaArenaFilter,
}: RankingFiltersProps) => {
  const { t } = useTranslation();

  return (
    <>
      <Flex gap={3} mb={4}>
        <Flex direction="col" gap={1} flex={1}>
          <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Version
          </Text>
          <Select value={version.value} onValueChange={version.onChange}>
            <Box
              asChild
              w="full"
              h={9}
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
              _focus={{ ringColor: "blue-500" }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box
              asChild
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <SelectContent>
                {versionsNonDisabledCollection.map((v) => (
                  <SelectItem key={v.value} value={v.value}>
                    {v.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Box>
          </Select>
        </Flex>

        <Flex direction="col" gap={1} flex={1}>
          <Text as="label" fontSize="2xs" fontWeight="bold" color="bpim-muted">
            Category
          </Text>
          <Select value={category.value} onValueChange={category.onChange}>
            <Box
              asChild
              w="full"
              h={9}
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
              _focus={{ ringColor: "blue-500" }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
            </Box>
            <Box
              asChild
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <SelectContent>
                {category.options
                  .filter((c) =>
                    c.value === "topRankers"
                      ? category.hasTopRankers
                      : category.isLatestVersion ||
                        c.value === "totalBpi" ||
                        c.value === "songs",
                  )
                  .map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Box>
          </Select>
        </Flex>
      </Flex>

      {areaArenaFilter && (
        <Flex gap={3} mb={4}>
          <Flex direction="col" gap={1} flex={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("ranking.filter.area")}
            </Text>
            <Select
              value={areaArenaFilter.area || "all"}
              onValueChange={areaArenaFilter.onAreaChange}
            >
              <Box
                asChild
                w="full"
                h={9}
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
                _focus={{ ringColor: "blue-500" }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box
                asChild
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
              >
                <SelectContent>
                  <SelectItem value="all">{t("ranking.filter.all")}</SelectItem>
                  {JAPAN_PREFECTURES.map((pref) => (
                    <SelectItem key={pref} value={pref}>
                      {pref}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>

          <Flex direction="col" gap={1} flex={1}>
            <Text
              as="label"
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("ranking.filter.arenaClass")}
            </Text>
            <Select
              value={areaArenaFilter.arenaClass || "all"}
              onValueChange={areaArenaFilter.onArenaClassChange}
            >
              <Box
                asChild
                w="full"
                h={9}
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
                _focus={{ ringColor: "blue-500" }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
              </Box>
              <Box
                asChild
                borderColor="bpim-border"
                bg="bpim-bg"
                color="bpim-text"
              >
                <SelectContent>
                  <SelectItem value="all">{t("ranking.filter.all")}</SelectItem>
                  {ARENA_RANK_ORDER.map((cls) => (
                    <SelectItem key={cls} value={cls}>
                      {cls}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Box>
            </Select>
          </Flex>
        </Flex>
      )}
    </>
  );
};

export default RankingFilters;
