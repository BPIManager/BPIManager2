import type { ReactNode } from "react";
import Fireworks from "react-canvas-confetti/dist/presets/fireworks";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <Flex
      position="fixed"
      inset={0}
      z={1000}
      align="center"
      justify="center"
      bg="bpim-bg/80"
      backdropBlur="sm"
      p={4}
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

      <Flex
        position="relative"
        z={1002}
        w="full"
        maxW={100}
        direction="col"
        align="center"
        gap={7}
        rounded="2xl"
        border
        borderColor="bpim-border"
        bg="bpim-surface-2"
        p={8}
        textAlign="center"
        shadow="2xl"
      >
        <Flex
          h={20}
          w={20}
          align="center"
          justify="center"
          rounded="full"
          bg="bpim-primary/10"
          color="bpim-primary"
        >
          {icon}
        </Flex>

        <Flex direction="col" gap={1}>
          <Text as="h2" fontSize="xl" fontWeight="black" color="bpim-text">
            {title}
          </Text>
          <Text as="p" fontSize="sm" fontWeight="bold" color="bpim-muted">
            {subtitle}
          </Text>
        </Flex>

        {children}

        <Flex w="full" direction="col" gap={3}>
          {actions}
        </Flex>
      </Flex>
    </Flex>
  );
};

export default ResultModalShell;
