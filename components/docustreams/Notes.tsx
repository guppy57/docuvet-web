/* eslint-disable jsx-a11y/alt-text */
import _ from "lodash";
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
  Image,
  PDFDownloadLink,
  BlobProvider,
} from "@react-pdf/renderer";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from "@/components/ui/select2";
import EditNotes from "@/components/docustreams/EditNotes";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";
import NotesSkeleton from "./NotesSkeleton";
import { getTemplates } from "@/lib/templates";
import TemplateRenderer from "@/components/templates/TemplateRenderer";
import ScoringPanel from "@/components/docustreams/ScoringPanel";
import NoTemplateViewer from "../templates/NoTemplateViewer";
import { userStore } from "@/stores/user";
import { useAtom } from "jotai";

interface NotesProps {
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  docustream_id: number;
  summary?: string;
  score?: number;
}

export default function Notes(props: NotesProps) {
  const [editing, setEditing] = useState(false);
  const [template, setTemplate] = useState<null | string>(null);
  const [templateId, setTemplateId] = useState("");
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [user] = useAtom(userStore);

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

  function handleCopy() {
    let text = document.getElementById("medical_notes")?.innerText;
    
    if (user?.show_kdv_notice_on_copy) {
      text = `${text}\n\nMedical Notes generated with Kreative DocuVet AI.`;
    }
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
        <View
          style={{
            flexDirection: "row",
            width: "100%",
            justifyContent: "space-between",
          }}
        >
          {user?.pdf_custom_image && user?.pdf_custom_image && (
            <Image
              src={user?.pdf_custom_image}
              style={{
                width: 200,
              }}
            />
          )}
          <Text style={{ color: "#5b5a5b", fontSize: 12 }}>
            {user?.pdf_top_page_info}
          </Text>
        </View>
        <View style={{ flexDirection: "column", width: "100%" }}>
          <Text
            style={{
              fontSize: 24,
              textAlign: "center",
              fontWeight: 700,
              letterSpacing: -0.02,
              paddingBottom: 24,
              paddingTop: 42,
            }}
          >
            Medical Record
          </Text>
          <View style={{ flexDirection: "column", width: "100%" }}>
            {user?.pdf_include_summary && (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 16, marginBottom: 4 }}>Summary</Text>
                <Text style={{ fontSize: 14, color: "#6d6c6d" }}>
                  {props.summary}
                </Text>
              </View>
            )}
            {user?.pdf_include_patient && (
              <View style={{ marginBottom: 16 }}>
                <Text
                  style={{ fontSize: 14, marginBottom: 4, paddingVertical: 4 }}
                >
                  Patient Information
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    width: "100%",
                    alignItems: "flex-start",
                  }}
                >
                  <View style={{ marginRight: 24 }}>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "bold",
                        color: "#6d6c6d",
                        marginBottom: 3,
                      }}
                    >
                      Name
                    </Text>
                    <Text style={{ fontSize: 12, color: "#086268" }}>
                      {props.patientName}
                    </Text>
                  </View>
                  <View style={{ marginRight: 24 }}>
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: "bold",
                        color: "#6d6c6d",
                        marginBottom: 3,
                      }}
                    >
                      Species
                    </Text>
                    <Text style={{ fontSize: 12, color: "#086268" }}>
                      {props.patientSpecies}
                    </Text>
                  </View>
                </View>
              </View>
            )}
            {data?.docustream_fields.map((field: any, index: number) => {
              return (
                <View
                  key={index}
                  style={{
                    paddingBottom: 4,
                    marginBottom: 16,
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
        <Text
          style={{
            color: "#5b5a5b",
            fontSize: 14,
            textAlign: "center",
          }}
        >
          {user?.pdf_bottom_page_info}
        </Text>
        {user?.pdf_docuvet_notice && (
          <Text
            style={{
              color: "#9a999a",
              fontSize: 12,
              marginTop: 8,
              textAlign: "center",
            }}
          >
            Medical Notes generated with Kreative DocuVet AI.
          </Text>
        )}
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
                <ScoringPanel
                  docustreamId={props.docustream_id}
                  score={props.score}
                />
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
                  if (value === "no-template") {
                    setTemplate("");
                    setTemplateId(value);
                  } else {
                    const templateObj = sortedTemplates[parseInt(value)];
                    setTemplate(templateObj.template);
                    setTemplateId(value);
                  }
                }}
              >
                <SelectTrigger className="">
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel className="text-brand-deepocean italic">
                      Your Templates
                    </SelectLabel>
                    {sortedTemplates.map((template: any, index: number) => (
                      <SelectItem key={index} value={index.toString()}>
                        {template.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel className="text-brand-deepocean italic border-t-2">
                      Defaults
                    </SelectLabel>
                    <SelectItem value="no-template">No Template</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </h2>
            <div id="medical_notes">
              {templateId === "no-template" && (
                <NoTemplateViewer docustreamFields={data?.docustream_fields} />
              )}
              {templateId !== "no-template" && (
                <TemplateRenderer
                  renderingMode="inDocustream"
                  templateContent={template || ""}
                  docustreamFields={data?.docustream_fields}
                />
              )}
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
            Edit Medical Notes
          </h2>
          <div className="space-y-6">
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
