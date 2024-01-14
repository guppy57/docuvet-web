export default function Container({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-7 px-4">
      <div className="col-span-2" />
      <div className="col-span-3">{children}</div>
      <div className="col-span-2" />
    </div>
  );
}
