import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";
interface SortButtonProps {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}

function SortButton({ active, icon, label, onClick }: SortButtonProps) {
  return (
    <ToggleChip appearance="solid" pressed={active} onClick={onClick}>
      {icon}
      {label}
    </ToggleChip>
  );
}

export default SortButton;
