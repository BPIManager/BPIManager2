import Box from "@/components/ui/complex/box/box";
import Flex from "@/components/ui/complex/box/flex";
import Grid from "@/components/ui/complex/box/grid";
import Text from "@/components/ui/complex/box/text";

const TimelineHeader = () => {
  return (
    <Flex
      position="sticky"
      top={0}
      z={20}
      w="full"
      direction="col"
      borderB
      borderColor="bpim-border"
      bg="bpim-bg/80"
      backdropBlur="md"
      px={3}
      py={2}
    >
      <Grid cols="[32px_1fr]" gap={3}>
        <Box w={8} />

        <Grid cols="[28px_1.5fr_1fr_1fr_1.2fr]" gap={1}>
          <HeaderText />
          <Box asChild textAlign="right">
            <HeaderText>RIVAL</HeaderText>
          </Box>
          <Box asChild textAlign="right">
            <HeaderText>GROWTH</HeaderText>
          </Box>
          <Box asChild textAlign="right">
            <HeaderText>YOU</HeaderText>
          </Box>
          <Box asChild textAlign="right">
            <HeaderText>DIFF</HeaderText>
          </Box>
        </Grid>
      </Grid>
    </Flex>
  );
};

const HeaderText = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => (
  <Text
    fontSize="2xs"
    fontWeight="bold"
    color="bpim-muted"
    className={className}
  >
    {children}
  </Text>
);

export default TimelineHeader;
