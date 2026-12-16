import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

/** 月間レビューの左上に重ねる「戻る」とプロフィールへのリンク。共有画像と同じ暗い面の上に置く */
export default function PageNav({
  onBack,
  profileHref,
}: {
  onBack: () => void;
  profileHref?: string;
}) {
  const { t } = useTranslation();
  return (
    <Flex position="fixed" left={4} top={4} z={50} align="center" gap={2}>
      <Flex
        as="button"
        onClick={onBack}
        align="center"
        gap={1.5}
        rounded="full"
        padX="md"
        padY="sm"
        textStyle="bodyStrong"
        backdropBlur="sm"
        transition="colors"
        _hover={{ bg: "white/10" }}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.6)",
        }}
      >
        <Box as={ArrowLeft} h={3.5} w={3.5} />
        Back
      </Flex>
      {profileHref && (
        <Flex
          asChild
          align="center"
          gap={1.5}
          rounded="full"
          padX="md"
          padY="sm"
          textStyle="bodyStrong"
          backdropBlur="sm"
          transition="colors"
          _hover={{ bg: "white/10" }}
        >
          <Link
            href={profileHref}
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            <Box as={User} h={3.5} w={3.5} />
            {t("monthlyReview.viewThisUsersProfile")}
          </Link>
        </Flex>
      )}
    </Flex>
  );
}
