import _ from 'lodash';

interface NoTemplateViewerProps {
  docustreamFields: any[];
}

export default function NoTemplateViewer(props: NoTemplateViewerProps) {
  return (
    <div>
      {_.sortBy(props.docustreamFields).map((field) => (}
    </div>
  );
}