export default function Container({ children }: { children: React.ReactNode }) {
  return <main className="max-w-[--max-width] mx-auto z-20 relative px-4 min-[740px]:p-0">{children}</main>;
}
