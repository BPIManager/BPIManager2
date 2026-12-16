import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { NearLoseSongItem } from "@/types/stats/nearLose";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface NearLoseRankItemProps {
  item: NearLoseSongItem;
  onClick: () => void;
}

const NearLoseRankItem = ({ item, onClick }: NearLoseRankItemProps) => {
  const { t } = useTranslation();
  return (
    <Flex
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      group
      position="relative"
      align="center"
      justify="between"
      gap={3}
      borderB
      borderColor="bpim-border"
      p={3}
      pl={4}
      transition="colors"
      cursor="pointer"
      _hover={{ bg: "bpim-overlay/50" }}
      _before={{
        position: "absolute",
        insetY: 0,
        left: 0,
        z: 10,
        w: 1,
        bg: "orange-400",
        alignContent: "['']",
      }}
    >
      <Flex minW={0} flex={1} align="center" gap={3}>
        <Box asChild h={8} w={8} rounded="full" bg="bpim-overlay">
          <Avatar>
            <AvatarImage
              src={String(item.rival.profileImage || "")}
              alt={item.rival.userName}
            />
            <Box asChild fontSize="2xs">
              <AvatarFallback>
                {item.rival.userName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Box>
          </Avatar>
        </Box>

        <Flex minW={0} direction="col" gap={0}>
          <Text truncate fontSize="sm" fontWeight="bold" color="bpim-text">
            {item.title}
          </Text>
          <Flex align="center" gap={1}>
            <Flex
              as="span"
              h={3.5}
              align="center"
              rounded="sm"
              px={2}
              fontSize="2xs"
              fontWeight="bold"
              color="bpim-text"
              bg={
                diffColors[item.difficulty] == null ? "bpim-overlay" : undefined
              }
              className={diffColors[item.difficulty]}
            >
              {String(item.difficulty).charAt(0)}
            </Flex>
            <Text fontSize="xs" color="bpim-muted">
              {item.rival.userName}
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Flex shrink={0} align="center" gap={4} fontFamily="mono">
        <Flex direction="col" align="end" gap={0}>
          <Text fontSize="xs" leading="none" color="bpim-muted">
            My EX
          </Text>
          <Text fontSize="sm" fontWeight="bold" color="bpim-text">
            {item.exScore}
          </Text>
        </Flex>
        <Flex direction="col" align="end" gap={0}>
          <Text
            fontSize="xs"
            fontWeight="bold"
            leading="none"
            color="bpim-warning"
          >
            {t("dashboard.ranking.toBeat")}
          </Text>
          <Text fontSize="sm" fontWeight="bold" color="bpim-warning">
            {item.exDiff}
            {t("dashboard.ranking.scoreUnit")}
          </Text>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default NearLoseRankItem;
