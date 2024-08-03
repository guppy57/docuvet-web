import Container from "@/components/Container";
import NaBehaviorManager from "@/components/settings/profile/NaBehaviorManager";
import PDFCustomizationOptions from "@/components/settings/PDFCustomizationOptions";
import SectionDivider from "@/components/SectionDivider";
import ShowNoticeOnCopy from "./ShowNoticeOnCopy";
import DefaultDocTypePicker from "./DefaultDocTypePicker";

export default function NotesContent() {
  return (
    <Container>
      <DefaultDocTypePicker />
      <SectionDivider />
      <ShowNoticeOnCopy />
      <SectionDivider />
      <PDFCustomizationOptions />
      <SectionDivider />
      <NaBehaviorManager />
    </Container>
  );
}