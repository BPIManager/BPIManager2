import { useId } from "react";
import { Upload } from "lucide-react";
import Text from "@/components/ui/complex/typography/text";

export interface FileDropFieldProps {
  label: string;
  description?: string;
  accept?: string;
  onFile: (file: File) => void;
}

export default function FileDropField({
  label,
  description,
  accept,
  onFile,
}: FileDropFieldProps) {
  const descriptionId = useId();

  return (
    <Text
      variant="inherit"
      as="label"
      className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border border-dashed border-bpim-border px-4 py-8 text-center hover:bg-bpim-overlay/30 focus-within:outline-2 focus-within:outline-bpim-primary"
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        const file = event.dataTransfer.files.item(0);
        if (file) onFile(file);
      }}
    >
      <Upload aria-hidden className="size-6 text-bpim-primary" />
      <Text variant="strong">{label}</Text>
      {description && (
        <Text id={descriptionId} variant="supporting">
          {description}
        </Text>
      )}
      <input
        type="file"
        className="sr-only"
        accept={accept}
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        onChange={(event) => {
          const file = event.currentTarget.files?.item(0);
          if (file) onFile(file);
          event.currentTarget.value = "";
        }}
      />
    </Text>
  );
}
