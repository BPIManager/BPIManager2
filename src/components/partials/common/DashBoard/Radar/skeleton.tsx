import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

const RadarSkeleton = () => {
  return (
    <DashCard>
      <Box asChild mb={4} h={3.5} w={25}>
        <Skeleton />
      </Box>

      <Grid cols={{ base: 1, md: 2 }} align="center" gap={8}>
        <Flex h={75} align="center" justify="center">
          <Box position="relative" h={50} w={50}>
            <Box
              position="absolute"
              inset={0}
              rounded="full"
              border
              borderColor="bpim-border"
            />
            <Box
              position="absolute"
              inset={7.5}
              rounded="full"
              border
              borderColor="bpim-border"
            />
            <Box
              position="absolute"
              inset={15}
              rounded="full"
              border
              borderColor="bpim-border"
            />
            <Box
              h="full"
              w="full"
              bg="bpim-primary/10"
              style={{
                clipPath:
                  "polygon(50% 10%, 90% 40%, 80% 80%, 30% 90%, 10% 50%)",
              }}
            />
          </Box>
        </Flex>

        <Flex direction="col" gap={2}>
          {[...Array(6)].map((_, i) => (
            <Box asChild key={i} h={9} w="full" rounded="md">
              <Skeleton />
            </Box>
          ))}
        </Flex>
      </Grid>
    </DashCard>
  );
};

export default RadarSkeleton;
