import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main
      className={`flex min-h-screen flex-col items-center justify-between p-24`}
    >
      <Link href="/dash/appointments">
        <Button variant="outline" size="sm">
          Sign in
        </Button>
      </Link>
    </main>
  );
}
