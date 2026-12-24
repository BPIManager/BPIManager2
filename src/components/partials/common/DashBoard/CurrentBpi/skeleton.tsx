import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";

/** BpiPoster と同じ高さの、塗りだけの面 */
const CurrentBpiSkeleton = () => (
  <DashCard variant="poster" pulse>
    <Box h={48} />
  </DashCard>
);

export default CurrentBpiSkeleton;
