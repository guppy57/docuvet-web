import { cn } from "@/lib/utils";
import IField from "@/types/IField";
import ISection from "@/types/ISection";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DotsSixVertical } from "@phosphor-icons/react/dist/ssr";

export default function Section({ section }: { section: ISection }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: section.id });
  
  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  }

  const baseStyles = "p-3 border border-neutrals-6 border-dashed rounded-xl bg-white grid grid-cols-8";
  const dragginStyles = isDragging ? "shadow-lg z-100 border-red-500" : "";

  return (
    <div className={cn(baseStyles, dragginStyles)} style={style} ref={setNodeRef} {...attributes} {...listeners}>
      <div className="col-span-7">
      <p className="text-lg font-bold text-brand-forrest">
        {section.title}
      </p>
      <p className="flex flex-wrap">
        <span className="text-md font-bold mr-1.5">Includes: </span>
        {section.fields.map((field: IField, index: number) => {
          if (field.species.length === 10) {
            return (
              <span key={field.field_id} className="text-md mr-1.5">
                {field.title}
                {index === section.fields.length - 1 ? "." : ","}
              </span>
            );
          } else {
            return (
              <span key={field.field_id} className="text-md mr-1.5">
                {field.title}{" "}
                <span className="font-medium italic text-brand-seafoam">
                  (
                  {field.species.map((species: string, index: number) => (
                    <span key={species}>
                      <span>{species}</span>
                      {index === field.species.length - 1 ? " " : ","}
                    </span>
                  ))}{" "}
                  only)
                </span>
                {index === section.fields.length - 1 ? "." : ","}
              </span>
            );
          }
        })}
      </p>
      </div>
      <div className="col-span-1 flex items-center justify-end">
      <DotsSixVertical className="w-6 h-6 text-neutrals-10" />
      </div>
    </div>
  );
}