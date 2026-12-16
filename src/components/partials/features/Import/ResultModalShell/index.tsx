import type { ReactNode } from "react";
import Fireworks from "react-canvas-confetti/dist/presets/fireworks";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  icon: ReactNode;
  title: string;
  subtitle: string;
  showFireworks: boolean;
  children?: ReactNode;
  actions: ReactNode;
}

const ResultModalShell = ({
  icon,
  title,
  subtitle,
  showFireworks,
  children,
  actions,
}: Props) => {
  return (
    <Surface
      display="flex"
      variant="tint"
      padding="lg"
      position="fixed"
      inset={0}
      z={1000}
      align="center"
      justify="center"
    >
      {showFireworks && (
        <Fireworks
          autorun={{ speed: 2, duration: 1500 }}
          style={{
            position: "fixed",
            inset: 0,
            width: "100%",
            height: "100%",
            zIndex: 1001,
            pointerEvents: "none",
          }}
        />
      )}

      <Surface
        display="flex"
        variant="floating"
        padding="xl"
        position="relative"
        z={1002}
        w="full"
        maxW={100}
        direction="col"
        align="center"
        gap={6}
        textAlign="center"
      >
        <Swatch
          display="flex"
          paint="primarySoft"
          h={20}
          w={20}
          align="center"
          justify="center"
          tone="primary"
        >
          {icon}
        </Swatch>

        <Flex direction="col" gap={1}>
          <Text as="h2" textStyle="display" tone="default">
            {title}
          </Text>
          <Text as="p" textStyle="heading" tone="muted">
            {subtitle}
          </Text>
        </Flex>

        {children}

        <Flex w="full" direction="col" gap={3}>
          {actions}
        </Flex>
      </Surface>
    </Surface>
  );
};

export default ResultModalShell;
