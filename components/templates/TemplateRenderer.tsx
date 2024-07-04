import { useMemo } from "react";

interface EditablTemplateRendererProps {
  templateContent: string;
  fields?: any; // TODO: eventually, we will have the fields to replace in the template
}

export default function TemplateRenderer(props: EditablTemplateRendererProps) {
  const parsedTemplate = useMemo(() => {
    return props.templateContent.replaceAll("<p></p>", "<br>");
  }, [props]);

  return (
    <div
      dangerouslySetInnerHTML={{ __html: parsedTemplate }}
      className="prose leading-[0.6rem]"
      style={{ whiteSpace: "pre-wrap" }}
    />
  );
}
