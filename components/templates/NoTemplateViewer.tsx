import _ from "lodash";
import { useToast } from "../ui/use-toast";

interface NoTemplateViewerProps {
  docustreamFields: any[];
}

export default function NoTemplateViewer(props: NoTemplateViewerProps) {
  const { toast } = useToast();

  function handleCopyToClipboard(title: string, value: string) {
    navigator.clipboard.writeText(value);
    toast({
      title: `Copied ${title} to clipboard!`,
      description: "This field has been copied. Paste it anywhere!",
    });
  }

  return (
    <div className="divide-y-2">
      {_.sortBy(props.docustreamFields, [
        function (o) {
          return o.title;
        },
      ]).map((field) => (
        <div key={field.id} className="grid grid-cols-3 gap-4 py-2">
          <p className="col-span-1 font-bold text-brand-forrest">
            {field.title}
          </p>
          <div className="col-span-2 display-field" onClick={() => {
            handleCopyToClipboard(field.title, field.value);
          }}>
            {field.format === "Bulleted List" &&
            field.value.slice(0, 2) === "- " ? (
              <ul className="list-outside list-disc">
                {field.value.split("\n").map((value: string, index: number) => {
                  return <li key={index}>{value.slice(2, -1)}</li>;
                })}
              </ul>
            ) : (
              <p>
                {field.value.split("\n").map((value: string, index: number) => {
                  return <p key={index}>{value}</p>;
                })}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
