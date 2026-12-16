"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dispatch, SetStateAction, useState } from "react";
import ProviderAvatarPicker from "@/components/partials/modal/ProviderAvatarPicker";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface AvatarSectionProps {
  image: string;
  onChange: (url: string) => void;
  setIsImageModalOpen: Dispatch<SetStateAction<boolean>>;
}

const AvatarSection = ({
  image,
  onChange,
  setIsImageModalOpen,
}: AvatarSectionProps) => {
  const { t } = useTranslation();
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const useDiceBearIcon = () => {
    const seed = Math.random().toString(36).substring(7);
    onChange(`https://api.dicebear.com/9.x/identicon/svg?seed=${seed}`);
  };

  return (
    <>
      <Flex align="center" gap={6} py={2}>
        <Box
          asChild
          h={18}
          w={18}
          border={2}
          borderColor="bpim-primary"
          shadow="lg"
          shadowColor="bpim-primary/20"
        >
          <Avatar>
            <Box asChild objectFit="cover">
              <AvatarImage src={image} alt="Avatar Preview" />
            </Box>
            <Box asChild bg="bpim-surface-2" color="bpim-muted" fontSize="xs">
              <AvatarFallback>Preview</AvatarFallback>
            </Box>
          </Avatar>
        </Box>

        <Flex direction="col" gap={1.5}>
          <Box
            asChild
            h={7}
            borderColor="bpim-border"
            px={3}
            fontSize="2xs"
            fontWeight="bold"
            _hover={{ bg: "bpim-overlay/50", color: "bpim-primary" }}
          >
            <Button
              variant="outline"
              size="xs"
              onClick={() => setIsPickerOpen(true)}
            >
              {t("settings.profile.avatar.useService")}
            </Button>
          </Box>
          <Box
            asChild
            h={7}
            borderColor="bpim-border"
            px={3}
            fontSize="2xs"
            fontWeight="bold"
            _hover={{ bg: "bpim-overlay/50", color: "bpim-primary" }}
          >
            <Button variant="outline" size="xs" onClick={useDiceBearIcon}>
              {t("settings.profile.avatar.random")}
            </Button>
          </Box>
          <Box
            asChild
            ml="auto"
            h={7}
            shrink={0}
            borderColor="bpim-border"
            fontSize="2xs"
            fontWeight="bold"
            _hover={{ bg: "bpim-overlay/50" }}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImageModalOpen(true)}
            >
              {t("settings.profile.avatar.upload")}
            </Button>
          </Box>
        </Flex>
      </Flex>

      <ProviderAvatarPicker
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        onSelect={onChange}
      />
    </>
  );
};

export default AvatarSection;
