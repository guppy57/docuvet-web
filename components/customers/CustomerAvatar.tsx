import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface CustomerAvatarProps {
  className?: string;
  customerInitials?: string;
  iconInt: number;
  key?: number | string;
}

export default function CustomerAvatar(props: CustomerAvatarProps) {
  const icon = props.iconInt || 1;
  const fallback = props.customerInitials || "C";

  return (
    <Avatar key={props.key} className={cn("w-6 h-6 text-sm", props.className)}>
      <AvatarImage
        src={`/customers/avatars/${icon.toString()}.png`}
        alt={`${fallback} avatar photo`}
      />
      <AvatarFallback delayMs={300}>{fallback}</AvatarFallback>
    </Avatar>
  );
}
