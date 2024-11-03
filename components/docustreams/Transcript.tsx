import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Document,
  Page,
  Text,
  View,
  PDFDownloadLink,
} from "@react-pdf/renderer";
import { Button } from "@/components/ui/button";
import {
  ClipboardText,
  FilePdf,
  Microphone,
} from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import TranscriptSkeleton from "@/components/docustreams/TranscriptSkeleton";
import PatientAvatar from "../patients/PatientAvatar";
import Summary from "@/components/docustreams/Summary";
import RenderTranscript from "./RenderTranscript";
import RenderTranscriptPDF from "./RenderTranscriptPDF";
import RecordButton from "@/components/RecordButton";
import IDocuStream from "@/types/IDocuStream";
import useTranscripts from "@/hooks/useTranscripts";

interface TranscriptProps {
  docustream: IDocuStream;
  docustream_id: number;
  patientName: string;
  patientSpecies: string;
  patientIcon?: number;
  provider_id: number;
  hasAudio: boolean;
  summary?: string;
}

export default function Transcript(props: TranscriptProps) {
  const { toast } = useToast();
  const { getTranscript } = useTranscripts();

  const { isPending, isSuccess, data } = useQuery({
    queryKey: ["docustream_transcript", props.docustream_id],
    queryFn: async () => {
      return await getTranscript(props.docustream_id);
    },
  });

  function handleCopy() {
    const text = document.getElementById("transcript")?.innerText;
    navigator.clipboard.writeText(text!);

    // @ts-ignore
    global?.analytics?.track("ds_transcript_copied_to_clipboard", {
      docustreamId: props.docustream_id,
    });

    toast({
      title: "Copied to clipboard",
      description: "The transcript has been copied to your clipboard.",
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
            Transcript
          </Text>
          <View style={{ flexDirection: "column", width: "100%" }}>
            <RenderTranscriptPDF
              docustreamId={props.docustream_id}
              transcript={data.transcript}
            />
          </View>
        </View>
      </Page>
    </Document>
  );

  if (isSuccess) {
    return (
      <div>
        <Summary summary={props.summary} className="mb-2" />
        {isPending && <TranscriptSkeleton />}
        {isSuccess && (
          <div>
            <div className="rounded-xl bg-white/70 border border-neutrals-4 w-full py-8 px-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center font-bold">
                  <PatientAvatar
                    speciesName={props.patientSpecies}
                    iconInt={props.patientIcon}
                    className="w-5 h-5 mr-1.5"
                  />
                  <p>{props.patientName}</p>
                </div>
                <div className="flex items-center justify-end space-x-1">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <RecordButton
                          triggerClassname="w-full min-[740px]:w-auto"
                          givenDocustream={props.docustream}
                          afterUpload={() => {
                            setTimeout(() => {
                              const dsDate = props.docustream.start_time;
                              const date = encodeURIComponent(
                                new Date(dsDate).toString()
                              );
                              window.location.href = `/dash/docustreams?date=${date}`;
                            }, 500);
                          }}
                        >
                          <Button
                            variant={"ghost"}
                            size={"icon"}
                            className="text-neutrals-8"
                            onClick={handleCopy}
                          >
                            <Microphone
                              weight="bold"
                              className="w-4 h-4 text-neutrals-8"
                            />
                          </Button>
                        </RecordButton>
                      </TooltipTrigger>
                      <TooltipContent className="w-[150px] p-2 flex items-center justify-center">
                        <p className="text-[14px] text-neutrals-10 font-medium text-center">
                          Record and add more content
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
                      <TooltipContent className="w-[150px] p-2 flex items-center justify-center">
                        <p className="text-[14px] text-neutrals-10 font-medium text-center">
                          Copy to clipboard
                        </p>
                      </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                      <TooltipTrigger>
                        <PDFDownloadLink
                          document={<Pdf />}
                          fileName="transcript.pdf"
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
                      <TooltipContent className="w-[200px] p-2 flex items-center justify-center">
                        <p className="text-[14px] text-neutrals-10 font-medium">
                          Export this transcript as PDF
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </div>
              <h2 className="text-2xl text-center font-bold tracking-tight mb-3 sm:mb-6 pt-2 sm:pt-0">
                Transcript
              </h2>
              <p className="text-neutrals-13" id="transcript">
                <RenderTranscript
                  docustreamId={props.docustream_id}
                  transcript={data.transcript}
                />
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
}
