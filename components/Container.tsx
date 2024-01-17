export default function Container({ children }: { children: React.ReactNode }) {
  return <div className="max-w-[--max-width] mx-auto">{children}</div>;
}
