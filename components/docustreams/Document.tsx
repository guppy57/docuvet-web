import IDocument from "../../types/IDocument";
import _ from "lodash";
import he from "he";
import { useMemo, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import {
  ClipboardText,
  FilePdf,
  PencilSimpleLine,
  X,
  Printer,
} from "@phosphor-icons/react/dist/ssr";
import {
  Document as PdfDocument,
  Page,
  Text,
  View,
  Image,
  PDFDownloadLink,
  BlobProvider,
} from "@react-pdf/renderer";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";
import { userStore } from "@/stores/user";
import { useAtom } from "jotai";
import { useToast } from "@/components/ui/use-toast";
import Tiptap from "./Tiptap";

interface DocumentProps {
  patientName: string;
  patientSpecies: string;
  patientIcon: number;
  docustreamId: number;
  summary: string;
  document: IDocument;
}

export default function Document(props: DocumentProps) {
  const [docContent, setDocContent] = useState(props.document.content);
  const [user] = useAtom(userStore);
  const { toast } = useToast();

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

  function handleCopy() {
    let text = props.document.content;

    if (user?.show_kdv_notice_on_copy) {
      text = `${text}\n\nMedical Notes generated with Kreative DocuVet AI.`;
    }
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("document_copied_to_clipboard", {
      docustreamId: props.document.docustream_id,
      documentId: props.document.id,
      patientName: props.patientName,
      patientSpecies: props.patientSpecies,
    });

    toast({
      title: "Copied to clipboard",
      description: `${he.decode(props.document.document_type_emoji_icon)} ${
        props.document.document_type_name
      } has been copied to your clipboard.`,
    });
  }

  const Pdf = () => (
    <PdfDocument>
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
            {props.document.document_type_name}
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
            {props.document.content && (
              <View style={{ marginBottom: 16 }}>
                <Text style={{ fontSize: 14 }}>{props.document.content}</Text>
              </View>
            )}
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
    </PdfDocument>
  );

  function getHTML() {
    let html = "";

    docContent!.split("\n").forEach((line) => {
      html += `<p>${line}</p>`;
    });

    return html;
  }

  return (
    <div>
      <Summary summary={props.summary} />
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
        <div>TITLE GOES HERE</div>
        <Tiptap content={getHTML()} onChange={setDocContent} />
      </div>
    </div>
  );
}
