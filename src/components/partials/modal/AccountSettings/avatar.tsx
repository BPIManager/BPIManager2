"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dispatch, SetStateAction, useState } from "react";
import ProviderAvatarPicker from "@/components/partials/modal/ProviderAvatarPicker";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
      <Inline gap="3xl" align="center" paddingY="md">
        <Avatar className="h-18 w-18 border-2 border-bpim-primary shadow-lg shadow-bpim-primary/20">
          <AvatarImage
            src={image}
            alt="Avatar Preview"
            className="object-cover"
          />
          <AvatarFallback className="bg-bpim-surface-2 text-bpim-muted text-xs">
            Preview
          </AvatarFallback>
        </Avatar>

        <Stack gap="sm">
          <Button
            variant="outline"
            size="xs"
            onClick={() => setIsPickerOpen(true)}
            borderColor="default"
            hoverBackground="overlay-muted"
            hoverForeground="primary"
            height="7"
            paddingX="lg"
            weight="bold"
          >
            {t("settings.profile.avatar.useService")}
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={useDiceBearIcon}
            borderColor="default"
            hoverBackground="overlay-muted"
            hoverForeground="primary"
            height="7"
            paddingX="lg"
            weight="bold"
          >
            {t("settings.profile.avatar.random")}
          </Button>
          <Button
            variant="outline"
            size="xs"
            onClick={() => setIsImageModalOpen(true)}
            borderColor="default"
            hoverBackground="overlay-muted"
            marginLeft="auto"
            height="7"
            noShrink
            weight="bold"
          >
            {t("settings.profile.avatar.upload")}
          </Button>
        </Stack>
      </Inline>

      <ProviderAvatarPicker
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        onSelect={onChange}
      />
    </>
  );
};

export default AvatarSection;
