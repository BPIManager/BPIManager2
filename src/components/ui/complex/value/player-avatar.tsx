import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const sizes = {
  xs: "size-6",
  sm: "size-7",
  md: "size-8",
  lg: "size-10",
};

export default function PlayerAvatar({
  name,
  image,
  masked = false,
  size = "md",
  className,
}: {
  name?: string | null;
  image?: string | null;
  masked?: boolean;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <Avatar aria-hidden className={cn("border border-bpim-border", sizes[size], className)}>
      {!masked && image && <AvatarImage src={image} alt="" loading="lazy" />}
      <AvatarFallback className="text-xs">
        {masked ? <Lock aria-hidden className="size-3.5" /> : name?.slice(0, 2)}
      </AvatarFallback>
    </Avatar>
  );
}
