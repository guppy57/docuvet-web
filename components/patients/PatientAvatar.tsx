import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PatientAvatarProps {
  className?: string;
  speciesName: string;
  iconInt?: number;
  key?: number | string;
}

export default function PatientAvatar(props: PatientAvatarProps) {
  const icon = props.iconInt || 1;

  return (
    <Avatar key={props.key} className={cn("w-6 h-6 text-sm", props.className)}>
      <AvatarImage
        src={`/patients/${props.speciesName.toLowerCase()}/${props.speciesName.toLowerCase()}_${icon.toString()}.svg`}
        alt={`${props.speciesName} avatar photo`}
      />
      <AvatarFallback>{props.speciesName.slice(0, 1)}</AvatarFallback>
    </Avatar>
  );
}
