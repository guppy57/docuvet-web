import _ from "lodash";
import { cn } from "@/lib/utils";
import { useEffect, useMemo, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import {
  ClipboardText,
  FilePdf,
  PencilSimpleLine,
  X,
  Printer,
} from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getDocustreamFields } from "@/lib/docustreams";
import {
  Document,
  Page,
  Text,
  View,
  PDFDownloadLink,
  BlobProvider,
} from "@react-pdf/renderer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select2";
import EditNotes from "@/components/docustreams/EditNotes";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";
import NotesSkeleton from "./NotesSkeleton";
import { getTemplates } from "@/lib/templates";
import TemplateRenderer from "@/components/templates/TemplateRenderer";

interface NotesProps {
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  docustream_id: number;
  summary?: string;
}

function Field({
  title,
  value,
  format,
  tracker,
}: {
  title: string;
  value: string;
  format: string;
  tracker: (type: string, data?: any) => void;
}) {
  const [hovering, setHovering] = useState(false);
  const fieldId = title.replace(/\s/g, "_").toLowerCase();
  const { toast } = useToast();

  function handleCopy() {
    const text = document
      .getElementById(fieldId)
      ?.innerText.replace("Click to copy this field to your clipboard", "");
    navigator.clipboard.writeText(text!);

    tracker("field", { fieldTitle: title });

    toast({
      title: `Copied ${title} to clipboard!`,
      description: "This field has been copied. Paste it anywhere!",
    });
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            className={cn(
              "p-2 hover:cursor-pointer rounded-md transition-all duration-200 ease-in-out",
              hovering ? "bg-seafoam-100/50" : null
            )}
            onClick={handleCopy}
          >
            {format !== "One Line" && (
              <div>
                <p className={`text-brand-deepocean font-bold`}>{title}</p>
                <p
                  className="text-neutrals-10 font-regular whitespace-pre-line"
                  id={fieldId}
                >
                  {value.trim().replace(/\*/g, "-")}
                </p>
              </div>
            )}
            {format === "One Line" && (
              <span className={`text-neutrals-10 whitespace-pre-line`}>
                <span className="font-bold text-brand-deepocean">{title}:</span>{" "}
                <span id={fieldId}>{value.trim().replace(/\*/g, "-")}</span>
              </span>
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" align="start" className="w-[180px]">
          Click to copy this field to your clipboard
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export default function Notes(props: NotesProps) {
  const [editing, setEditing] = useState(false);
  const [template, setTemplate] = useState(null);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { isPending, isSuccess, data } = useQuery({
    queryKey: ["docustream_fields", props.docustream_id],
    queryFn: async () => {
      return await getDocustreamFields({
        id: props.docustream_id,
        key: cookies.kreative_id_key,
      });
    },
  });

  const templatesData = useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      return await getTemplates(cookies.kreative_id_key);
    },
  });

  const sortedTemplates = useMemo(() => {
    if (templatesData.isSuccess && templatesData.data) {
      return _.sortBy(templatesData.data.templates, ["title"]);
    }

    return [];
  }, [templatesData]);

  useEffect(() => {
    if (templatesData.isSuccess && templatesData.data && !template) {
      setTemplate(sortedTemplates[0].template);
    }
  }, [templatesData, sortedTemplates, template]);

  function track(type: string, data?: any) {
    let tag = "ds_notes_copied_to_clipboard";

    if (type === "section") tag = "ds_notes_section_copied_to_clipboard";
    else if (type === "field") tag = "ds_notes_field_copied_to_clipboard";

    // @ts-ignore
    global?.analytics?.track(tag, {
      docustreamId: props.docustream_id,
      patientName: props.patientName,
      patientSpecies: props.patientSpecies,
      ...data,
    });
  }

  // TODO edit this to copy all the Fields without the formatting of the engine BUT with the formatting on the Field model
  function handleCopy() {
    const text = document.getElementById("medical_notes")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("ds_notes_copied_to_clipboard", {
      docustreamId: props.docustream_id,
      patientName: props.patientName,
      patientSpecies: props.patientSpecies,
    });

    toast({
      title: "Copied to clipboard",
      description: "The medical record has been copied to your clipboard.",
    });
  }

  // TODO edit this to use the Template Rendering engine somehow instead of NoteSections
  // ?? create a new component that takes the template and the fields and returns a PDF
  const Pdf = () => (
    <Document>
      <Page
        size="A4"
        style={{
          padding: 24,
          backgroundColor: "white",
        }}
      >
        <View style={{ flexDirection: "column", width: "100%" }}>
          <Text
            style={{
              fontSize: 24,
              textAlign: "center",
              fontWeight: 700,
              letterSpacing: -0.02,
              paddingVertical: 24,
            }}
          >
            Medical Record
          </Text>
          <View style={{ flexDirection: "column", width: "100%" }}>
            {data?.docustream_fields.map((field: any, index: number) => {
              return (
                <View
                  key={index}
                  style={{
                    paddingBottom: 4,
                    flexDirection: "column",
                    width: "100%",
                  }}
                >
                  <Text
                    style={{
                      color: "#086268",
                      fontWeight: 700,
                      marginTop: 4,
                      fontSize: 14,
                    }}
                  >
                    {field.title}
                  </Text>
                  <Text
                    style={{
                      color: "#413f40",
                      fontSize: 12,
                      paddingTop: 4,
                    }}
                  >
                    {field.value.includes("NA") ||
                    field.value.includes("N/A") ? (
                      <Text
                        style={{
                          fontStyle: "italic",
                          color: "#9a999a",
                        }}
                      >
                        Not mentioned
                      </Text>
                    ) : (
                      <Text>{field.value.trim().replace(/\*/g, "-")}</Text>
                    )}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </Page>
    </Document>
  );

  const PatientTag = useMemo(
    () => (
      <div className="flex items-center font-bold">
        <PatientAvatar
          speciesName={props.patientSpecies}
          iconInt={props.patientIcon}
          className="w-5 h-5 mr-1.5"
        />
        {props.patientName}
      </div>
    ),
    [props]
  );

  return (
    <div>
      <Summary summary={props.summary} />
      {isSuccess &&
        templatesData.isSuccess &&
        !editing &&
        template !== null && (
          <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full pt-6 pb-12 px-10">
            <div className="flex items-center justify-between">
              {PatientTag}
              <div className="flex items-center justify-end space-x-1">
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={"ghost"}
                        size={"icon"}
                        className="text-neutrals-8"
                        onClick={() => setEditing(!editing)}
                      >
                        <PencilSimpleLine
                          weight="bold"
                          className="w-4 h-4 text-neutrals-8"
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                      <p className="text-[14px] text-neutrals-10 font-medium">
                        Edit this note
                      </p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={"ghost"}
                        size={"icon"}
                        className="text-neutrals-8"
                        onClick={handleCopy}
                      >
                        <ClipboardText
                          weight="bold"
                          className="w-4 h-4 text-neutrals-8"
                        />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="w-[140px] p-2 flex items-center justify-center">
                      <p className="text-[14px] text-neutrals-10 font-medium">
                        Copy to clipboard
                      </p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <PDFDownloadLink
                        document={<Pdf />}
                        fileName={`${props.patientName}_${props.patientSpecies}_medical_record.pdf`}
                      >
                        {({ blob, url, loading, error }) => (
                          <Button
                            variant={"ghost"}
                            size={"icon"}
                            className="text-neutrals-8"
                          >
                            <FilePdf
                              weight="bold"
                              className="w-4 h-4 text-neutrals-8"
                            />
                          </Button>
                        )}
                      </PDFDownloadLink>
                    </TooltipTrigger>
                    <TooltipContent className="w-[180px] p-2 flex items-center justify-center">
                      <p className="text-[14px] text-neutrals-10 font-medium">
                        Export this note as PDF
                      </p>
                    </TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger>
                      <BlobProvider document={<Pdf />}>
                        {({ url, blob }) => (
                          <a href={url!} target="_blank">
                            <Button
                              variant={"ghost"}
                              size={"icon"}
                              className="text-neutrals-8"
                            >
                              <Printer
                                weight="bold"
                                className="w-4 h-4 text-neutrals-8"
                              />
                            </Button>
                          </a>
                        )}
                      </BlobProvider>
                    </TooltipTrigger>
                    <TooltipContent className="w-[120px] p-2 flex items-center justify-center">
                      <p className="text-[14px] text-neutrals-10 font-medium">
                        Print this note
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
            <h2 className="text-2xl mb-6 flex items-center justify-center">
              <Select
                defaultValue="0"
                onValueChange={(value: string) => {
                  const templateObj = sortedTemplates[parseInt(value)];
                  setTemplate(templateObj.template);
                }}
              >
                <SelectTrigger className="">
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  {sortedTemplates.map((template: any, index: number) => (
                    <SelectItem key={index} value={index.toString()}>
                      {template.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </h2>
            {/* <div className="space-y-3" id="medical_notes">
            {data?.docustream_fields.map((field: any) => (
              <Field
                key={field.title}
                title={field.title}
                value={field.value}
                format={field.format}
                tracker={track}
              />
            ))}
          </div> */}
            <TemplateRenderer
              renderingMode="inDocustream"
              templateContent={template || ""}
              docustreamFields={data?.docustream_fields}
            />
          </div>
        )}
      {isSuccess && editing && (
        <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full pt-6 pb-12 mb-24 px-10">
          <div className="flex items-center justify-between">
            {PatientTag}
            <div className="flex items-center justify-end space-x-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={"ghost"}
                      size={"icon"}
                      className="text-neutrals-8"
                      onClick={() => setEditing(!editing)}
                    >
                      <X weight="bold" className="w-4 h-4 text-neutrals-8" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="w-[170px] p-2 flex items-center justify-center">
                    <p className="text-[14px] text-neutrals-10 font-medium">
                      Go back to view mode
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            Medical Record
          </h2>
          <div className="space-y-6" id="medical_notes">
            <EditNotes
              fields={data?.docustream_fields}
              docustreamId={props.docustream_id}
            />
          </div>
        </div>
      )}
      {isPending && template === null && <NotesSkeleton />}
    </div>
  );
}
