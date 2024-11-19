import Container from "@/components/Container";
import PDFCustomizationOptions from "@/components/settings/documents/PDFCustomizationOptions";
import SectionDivider from "@/components/SectionDivider";
import ShowNoticeOnCopy from "./ShowNoticeOnCopy";

export default function DocumentsContent() {
  return (
    <Container>
      <ShowNoticeOnCopy />
      <SectionDivider />
      <PDFCustomizationOptions />
    </Container>
  );
}
