import { Button } from "@/components/ui/button";
interface SortButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function SortButton({ active, icon, label, onClick }: SortButtonProps) {
  return (
    <Button
      variant="unstyled"
      onClick={onClick}
      display={"flex"}
      align={"center"}
      gap={"xs"}
      radius={"full"}
      paddingX={"comfortable"}
      paddingY={"xs"}
      textSize={"11px"}
      textWeight={"bold"}
      transition={"colors"}
      background={active ? "primary" : undefined}
      foreground={!active ? "muted" : active ? "background" : undefined}
      surface={!active ? "overlay" : undefined}
      hoverForeground={!active ? "text" : undefined}
    >
      {icon}
      {label}
    </Button>
  );
}

export default SortButton;
