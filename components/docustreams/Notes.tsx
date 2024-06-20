import _ from "lodash";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";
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
import { getDocuStreamNotes } from "@/lib/docustreams";
import { SingleApptSkeleton } from "@/components/appointment_types/ApptTypesSkeleton";
import {
  Document,
  Page,
  Text,
  View,
  PDFDownloadLink,
  BlobProvider,
} from "@react-pdf/renderer";
import EditNotes from "@/components/docustreams/EditNotes";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";

interface NotesProps {
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  docustream_id: number;
  appointment_type: string;
  summary?: string;
}

function Field({
  title,
  value,
  fieldLength,
  style,
  format,
  tracker,
}: {
  title: string;
  value: string;
  fieldLength: number;
  style: string;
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
              "pb-2 hover:cursor-pointer",
              style,
              hovering ? "bg-seafoam-50" : null
            )}
            onClick={handleCopy}
          >
            {format !== "One Line" && (
              <div>
                <p
                  className={`text-brand-deepocean font-bold mt-2 ${
                    fieldLength > 1 ? "block" : "hidden"
                  }`}
                >
                  {title}
                </p>
                <p
                  className="text-neutrals-10 font-regular whitespace-pre-line"
                  id={fieldId}
                >
                  {value.trim().replace(/\*/g, "-")}
                </p>
              </div>
            )}
            {format === "One Line" && (
              <span
                className={`mt-2 text-neutrals-10 whitespace-pre-line ${
                  fieldLength > 1 ? "block" : "hidden"
                }`}
              >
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

function Section({
  title,
  fields,
  tracker,
}: {
  title: string;
  fields: any[];
  tracker: (type: string, data?: any) => void;
}) {
  const [hovering, setHovering] = useState(false);
  const sectionId = title.replace(/\s/g, "_").toLowerCase();
  const { toast } = useToast();
  const titleStyle =
    "text-brand-forrest hover:cursor-pointer font-bold text-xl tracking-tight mb-1 rounded-sm";

  function handleCopy() {
    const text = document
      .getElementById(sectionId)
      ?.innerText.replace("Click to copy this section to your clipboard", "");
    navigator.clipboard.writeText(text!);

    tracker("section", { sectionTitle: title });

    toast({
      title: `Copied ${title} to clipboard!`,
      description: "This section has been copied. Paste it anywhere!",
    });
  }

  return (
    <div className="pb-3">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <h3
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
              className={cn(titleStyle, hovering ? "bg-seafoam-50" : null)}
              onClick={handleCopy}
            >
              {title === "Other (Not in Appointment Type)"
                ? "Other (no longer in Note Type)"
                : title}
            </h3>
          </TooltipTrigger>
          <TooltipContent side="right" className="w-[180px]">
            Click to copy this section to your clipboard
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="border-b-2 border-b-neutrals-5" />
      <div className="space-y-2" id={sectionId}>
        {fields !== undefined &&
          _.sortBy(fields, "field.title").map((field: any) => {
            return (
              <Field
                key={field.title}
                title={field.field.title}
                value={field.value}
                fieldLength={fields.length}
                style={hovering ? "bg-seafoam-50" : ""}
                format={field.field.format || "Bulleted List"}
                tracker={tracker}
              />
            );
          })}
      </div>
    </div>
  );
}

export default function Notes(props: NotesProps) {
  const [editing, setEditing] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { isPending, isSuccess, data } = useQuery({
    queryKey: ["docustream_notes", props.docustream_id],
    queryFn: async () => {
      return await getDocuStreamNotes({
        id: props.docustream_id,
        key: cookies.kreative_id_key,
      });
    },
  });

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
            {props.appointment_type}
          </Text>
          <View style={{ flexDirection: "column", width: "100%" }}>
            {data?.note_sections.map((section: any) => {
              if (
                section.name.includes("Other") &&
                section.fields.length === 0
              ) {
                return;
              }

              return (
                <View key={section.id} style={{ paddingBottom: 12 }}>
                  <Text
                    style={{
                      color: "#076448",
                      fontWeight: 700,
                      fontSize: 16,
                      letterSpacing: -0.03,
                    }}
                  >
                    {section.name}
                  </Text>
                  <View style={{ marginBottom: 8 }}>
                    {section.fields !== undefined &&
                      _.sortBy(section.fields, "field.title").map(
                        (field: any, index: number) => {
                          return (
                            <View
                              key={index}
                              style={{
                                paddingBottom: 4,
                                flexDirection: "column",
                                width: "100%",
                              }}
                            >
                              {section.fields.length > 1 && (
                                <Text
                                  style={{
                                    color: "#086268",
                                    fontWeight: 700,
                                    marginTop: 4,
                                    fontSize: 14,
                                  }}
                                >
                                  {field.field.title}
                                </Text>
                              )}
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
                                  <Text>
                                    {field.value.trim().replace(/\*/g, "-")}
                                  </Text>
                                )}
                              </Text>
                            </View>
                          );
                        }
                      )}
                  </View>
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
      {isSuccess && !editing && (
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
                      fileName={`${props.patientName}_${
                        props.patientSpecies
                      }_${props.appointment_type.replace(" ", "_")}_notes.pdf`}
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
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            {props.appointment_type}
          </h2>
          <div className="space-y-6" id="medical_notes">
            {data?.note_sections.map((section: any) => {
              if (
                section.name.includes("Other") &&
                section.fields.length === 0
              ) {
                return;
              }

              return (
                <Section
                  key={section.id}
                  title={section.name}
                  fields={section.fields}
                  tracker={track}
                />
              );
            })}
          </div>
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
            {props.appointment_type}
          </h2>
          <div className="space-y-6" id="medical_notes">
            <EditNotes
              notesAndSections={data?.note_sections}
              docustreamId={props.docustream_id}
            />
          </div>
        </div>
      )}
      {isPending && <SingleApptSkeleton />}
    </div>
  );
}
