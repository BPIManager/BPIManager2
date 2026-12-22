import { useUser } from "@/contexts/users/UserContext";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useSongPlayOptions } from "@/hooks/songs/useSongPlayOptions";
import {
  FILTER_OF_OPTION,
  type PatternFilter,
} from "@/types/songs/playOptions";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import PlayOptionBars from "@/components/partials/common/Songs/PlayOptionBars";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";

interface PlayOptionsCardProps {
  songId: number;
  song: { title: string; difficulty: string };
  /** オプションを押したとき。そのオプションで出る並びへの絞り込みを渡す */
  onSelectFilter: (filter: PatternFilter) => void;
}

/** 1 譜面の推奨オプション。当たり譜面を作っていない譜面では何も出さない */
function PlayOptionsCard({
  songId,
  song,
  onSelectFilter,
}: PlayOptionsCardProps) {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const { options, vote } = useSongPlayOptions(songId, fbUser ?? null);
  if (!options) return null;
  return (
    <Flex asChild direction="col" gap={3}>
      <DashCard padding="md" as="section">
        <Flex align="center" justify="between" gap={2}>
          <Text as="h3" textStyle="heading" tone="default">
            {t("songDetail.options.title")}
          </Text>
          <PlaySideToggle />
        </Flex>
        <PlayOptionBars
          options={options}
          song={song}
          onVote={
            fbUser
              ? (side, option, on) => void vote(side, option, on)
              : undefined
          }
          onSelect={(option) => {
            const filter = FILTER_OF_OPTION[option];
            if (filter) onSelectFilter(filter);
          }}
        />
      </DashCard>
    </Flex>
  );
}

export default PlayOptionsCard;
