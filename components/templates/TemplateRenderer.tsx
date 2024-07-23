import { useMemo, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { getFields } from "@/lib/fields";
import { useCookies } from "react-cookie";
import { useToast } from "../ui/use-toast";

interface EditablTemplateRendererProps {
  renderingMode: "inManager" | "inDocustream";
  templateContent: string;
  docustreamFields?: any;
}

export default function TemplateRenderer(props: EditablTemplateRendererProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const fieldsData = useQuery({
    queryKey: ["fields"],
    queryFn: async () => {
      return await getFields(cookies.kreative_id_key);
    },
  });

  const docustreamFieldsDict = useMemo(() => {
    if (!props.docustreamFields) return {};

    let fieldsDict: any = {};

    for (const field of props.docustreamFields) {
      fieldsDict[field.title] = field.value;
    }

    return fieldsDict;
  }, [props.docustreamFields]);

  const parsedTemplateForDocustream = useMemo(() => {
    if (!props.templateContent) return "";

    let parsedTemplate = props.templateContent;

    parsedTemplate = parsedTemplate.replaceAll("<p></p>", "<br>");
    parsedTemplate = parsedTemplate.replaceAll('class="mention"', 'class="display-field"');

    if (fieldsData.data && docustreamFieldsDict) {
      for (const field of fieldsData.data.fields) {
        let valueForField;

        try {
          valueForField = docustreamFieldsDict[field.title];
        } catch (e) {
          continue;
        }

        if (!valueForField) continue;

        parsedTemplate = parsedTemplate.replaceAll(
          field.template_tag,
          valueForField
        );
      }
    }

    return parsedTemplate;
  }, [props, docustreamFieldsDict, fieldsData.data]);

  const copy = useCallback((title: string, value: string) => {
    navigator.clipboard.writeText(value);
    toast({
      title: `Copied ${title} to clipboard!`,
      description: "This field has been copied. Paste it anywhere!",
    });
  }, [toast]);

  useEffect(() => {
    const elements = document.querySelectorAll(".display-field");

    elements.forEach((element: any) => {
      const fieldTitle = element.dataset.id; // @ts(2339)-ignore
      const fieldValue = docustreamFieldsDict[fieldTitle];
      element.addEventListener("click", () => copy(fieldTitle, fieldValue));
    });

    return () => {
      elements.forEach((element: any) => {
        const fieldTitle = element.dataset.id; // @ts(2339)-ignore
        const fieldValue = docustreamFieldsDict[fieldTitle];
        element.removeEventListener("click", () => copy(fieldTitle, fieldValue));
      });
    };
  }, [copy, docustreamFieldsDict, parsedTemplateForDocustream, toast]);

  const parsedTemplateForManager = useMemo(() => {
    let parsedTemplate = props.templateContent;

    parsedTemplate = parsedTemplate.replaceAll("<p></p>", "<br>");

    return parsedTemplate;
  }, [props]);

  return (
    <div
      dangerouslySetInnerHTML={{
        __html:
          props.renderingMode === "inDocustream"
            ? parsedTemplateForDocustream
            : parsedTemplateForManager,
      }}
      className="prose"
      style={{ whiteSpace: "pre-wrap" }}
    />
  );
}
