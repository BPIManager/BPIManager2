import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
const fmt = (n: number) => n.toLocaleString("ja-JP");

function CompareBar({
  label,
  myValue,
  rivalValue,
  myName,
  rivalName,
  myColor,
  rivalColor,
}: {
  label: string;
  myValue: number;
  rivalValue: number;
  myName: string;
  rivalName: string;
  myColor: string;
  rivalColor: string;
}) {
  const total = myValue + rivalValue || 1;
  const myPct = Math.round((myValue / total) * 100);
  const rivalPct = 100 - myPct;

  return (
    <div>
      <Flex
        mb={1}
        align="center"
        justify="between"
        fontSize="2xs"
        fontWeight="bold"
        color="bpim-muted"
      >
        <span>{label}</span>
      </Flex>
      <Flex align="center" gap={2} fontSize="xs">
        <Text
          tabularNums
          w={16}
          truncate
          textAlign="right"
          fontWeight="bold"
          color="bpim-text"
        >
          {fmt(myValue)}
        </Text>
        <Flex h={2} flex={1} overflow="hidden" rounded="full">
          <Box
            transition="all"
            duration={500}
            style={{ width: `${myPct}%`, backgroundColor: myColor }}
          />
          <Box
            transition="all"
            duration={500}
            style={{ width: `${rivalPct}%`, backgroundColor: rivalColor }}
          />
        </Flex>
        <Text tabularNums w={16} truncate fontWeight="bold" color="bpim-text">
          {fmt(rivalValue)}
        </Text>
      </Flex>
      <Flex mt={0.5} align="center" justify="between" fontSize="2xs">
        <span style={{ color: myColor }}>
          {myName} ({myPct}%)
        </span>
        <span style={{ color: rivalColor }}>
          ({rivalPct}%) {rivalName}
        </span>
      </Flex>
    </div>
  );
}

export default CompareBar;
