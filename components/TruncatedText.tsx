export default function TruncatedText({ text, maxLength }) {
  const style = {
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: `${maxLength}ch`,
  };

  return <div style={style}>{text}</div>;
}