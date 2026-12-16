import Flex from "@/components/ui/complex/layout/box/flex";
interface SortButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function SortButton({ active, icon, label, onClick }: SortButtonProps) {
  return (
    <Flex
      as="button"
      onClick={onClick}
      align="center"
      gap={1}
      rounded="full"
      padX="sm"
      padY="xs"
      textStyle="bodyStrong"
      tone={active ? "inverse" : "muted"}
      transition="colors"
      bg={active ? "bpim-primary" : "bpim-overlay"}
      _hover={{ color: active ? undefined : "bpim-text" }}
    >
      {icon}
      {label}
    </Flex>
  );
}

export default SortButton;
