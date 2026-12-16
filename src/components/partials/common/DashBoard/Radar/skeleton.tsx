import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { Skeleton } from "@/components/ui/skeleton";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Grid from "@/components/ui/complex/layout/box/grid";

const RadarSkeleton = () => {
  return (
    <DashCard gap={4}>
      <Box asChild h={3.5} w={25}>
        <Skeleton />
      </Box>

      <Grid cols={{ base: 1, md: 2 }} align="center" gap={8}>
        <Flex h={75} align="center" justify="center">
          <Box position="relative" h={50} w={50}>
            <Surface
              variant="outline"
              shape="pill"
              position="absolute"
              inset={0}
            />
            <Surface
              variant="outline"
              shape="pill"
              position="absolute"
              inset={7.5}
            />
            <Surface
              variant="outline"
              shape="pill"
              position="absolute"
              inset={15}
            />
            <Swatch
              paint="primarySoft"
              shape="square"
              h="full"
              w="full"
              style={{
                clipPath:
                  "polygon(50% 10%, 90% 40%, 80% 80%, 30% 90%, 10% 50%)",
              }}
            />
          </Box>
        </Flex>

        <Flex direction="col" gap={2}>
          {[...Array(6)].map((_, i) => (
            <Box asChild key={i} h={9} w="full">
              <Skeleton />
            </Box>
          ))}
        </Flex>
      </Grid>
    </DashCard>
  );
};

export default RadarSkeleton;
