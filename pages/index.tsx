import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main
      className={`flex min-h-screen flex-col items-center justify-between p-24`}
    >
      <h1 className="text-4xl font-bold text-center">Hello</h1>
      <Button variant="outline" size="sm">Button</Button>
    </main>
  );
}
