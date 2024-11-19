import Container from "@/components/Container";
import SectionDivider from "@/components/SectionDivider";
import DocumentTypesManager from "./DocumentTypesManager";
import DefaultDocTypePicker from "./DefaultDocTypePicker";

export default function TemplatesContent() {
  return (
    <Container>
      <DocumentTypesManager />
      <SectionDivider />
      <DefaultDocTypePicker />
    </Container>
  )
}