import { Swords, User, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface ModeSwitchBannerProps {
  type: "user" | "rival";
  targetUserId: string;
  isMe: boolean;
}

const ModeSwitchBanner = ({
  type,
  targetUserId,
  isMe,
}: ModeSwitchBannerProps) => {
  if (isMe) return null;

  const isRivalMode = type === "rival";

  return (
    <Flex
      mb={4}
      wrap="wrap"
      align="center"
      gap={4}
      rounded="lg"
      border
      p={3}
      borderColor={isRivalMode ? "orange-500/30" : "blue-500/30"}
      bg={isRivalMode ? "orange-500/10" : "bpim-primary/10"}
    >
      <Flex flex={1} align="center" gap={2} minW="fit">
        <Box
          as={Swords}
          h={4}
          w={4}
          color={isRivalMode ? "bpim-warning" : "bpim-text"}
        />
        <Text
          fontSize="xs"
          fontWeight="bold"
          whitespace="nowrap"
          color={isRivalMode ? "bpim-warning" : "bpim-primary"}
        >
          {isRivalMode ? "ライバル比較モード" : "スコアを比較しますか?"}
        </Text>
      </Flex>

      <Box
        asChild
        h={7}
        px={2}
        fontWeight="bold"
        transition="all"
        borderColor={isRivalMode ? "orange-500/50" : "blue-500/50"}
        color={isRivalMode ? "bpim-warning" : "bpim-primary"}
        _hover={{ bg: isRivalMode ? "orange-500/20" : "bpim-primary/20" }}
      >
        <Button asChild variant="outline" size="xs">
          <Link
            href={
              isRivalMode ? `/users/${targetUserId}` : `/rivals/${targetUserId}`
            }
          >
            {isRivalMode ? (
              <Box as={User} mr={1} h={3.5} w={3.5} />
            ) : (
              <Box as={Swords} mr={1} h={3.5} w={3.5} />
            )}
            <span>
              {isRivalMode ? "プロフィールを表示" : "スコア比較モード"}
            </span>
            <Box as={ChevronRight} ml={1} h={3.5} w={3.5} />
          </Link>
        </Button>
      </Box>
    </Flex>
  );
};

export default ModeSwitchBanner;
