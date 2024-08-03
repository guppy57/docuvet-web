interfacce DocumentProps {
  document: Document;
  onDocumentChange: (document: Document) => void;
}

export default function Document(props: DocumentProps) {
  return (
    <div></div>
  )
}