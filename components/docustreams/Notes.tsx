import _ from "lodash";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { ClipboardText, FilePdf } from "@phosphor-icons/react/dist/ssr";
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
} from "@react-pdf/renderer";

interface NotesProps {
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  docustream_id: number;
  appointment_type: string;
}

export default function Notes(props: NotesProps) {
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["docustream_notes", props.docustream_id],
    queryFn: async () => {
      return await getDocuStreamNotes({
        id: props.docustream_id,
        key: cookies.kreative_id_key,
      });
    },
  });

  function getGroupedRecords() {
    const groupedRecords = _.groupBy(data.notes, "field.section_id");
    return groupedRecords;
  }

  function getSortedSections(): any[] {
    const sortedSections = _.sortBy(data.sections, (item) =>
      item.title.toLowerCase()
    );
    return sortedSections;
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
            {getSortedSections().map((section: any) => {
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
                    {section.title}
                  </Text>
                  <View style={{ marginBottom: 8 }}>
                    {getGroupedRecords()[section.id].map((field: any) => {
                      return (
                        <View
                          key={field.title}
                          style={{
                            paddingBottom: 4,
                            flexDirection: "column",
                            width: "100%",
                          }}
                        >
                          {getGroupedRecords()[section.id].length > 1 && (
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
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </Page>
    </Document>
  );

  return (
    <div>
      {isSuccess && (
        <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 mb-24 px-10">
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
            </TooltipProvider>
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight mb-6">
            {props.appointment_type}
          </h2>
          <div className="space-y-6" id="medical_notes">
            {getSortedSections().map((section: any) => {
              return (
                <div key={section.id} className="pb-3">
                  <h3 className="text-brand-forrest font-bold text-xl tracking-tight">
                    {section.title}
                  </h3>
                  <div className="space-y-2">
                    {getGroupedRecords()[section.id].map((field: any) => {
                      return (
                        <div key={field.title} className="pb-2">
                          <p
                            className={`text-brand-deepocean font-bold mt-2 ${
                              getGroupedRecords()[section.id].length > 1
                                ? "block"
                                : "hidden"
                            }`}
                          >
                            {field.field.title}
                          </p>
                          <p className="text-neutrals-10 font-regular whitespace-pre-line">
                            {field.value.includes("NA") ||
                            field.value.includes("N/A") ? (
                              <span className="italic font-neutrals-7">
                                Not mentioned
                              </span>
                            ) : (
                              <span>
                                {field.value.trim().replace(/\*/g, "-")}
                              </span>
                            )}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {isLoading && <SingleApptSkeleton />}
    </div>
  );
}
