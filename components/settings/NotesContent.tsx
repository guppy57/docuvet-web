import Container from "@/components/Container";
import NaBehaviorManager from "@/components/settings/profile/NaBehaviorManager";
import PDFCustomizationOptions from "@/components/settings/PDFCustomizationOptions";
import SectionDivider from "@/components/SectionDivider";

export default function NotesContent() {
  return (
    <Container>
      <PDFCustomizationOptions />
      <SectionDivider />
      <NaBehaviorManager />
    </Container>
  );
}