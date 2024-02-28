import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main
      className={`flex min-h-screen items-center justify-center space-x-2 p-24`}
    >
      <Link href="/dash/appointments">
        <Button variant="default" size="sm">
          Sign in
        </Button>
      </Link>
      <Link
        href={`https://id.kreativeusa.com/signup?aidn=${process.env.NEXT_PUBLIC_AIDN}&testing=true`}
      >
        <Button variant="outline" size="sm">
          Sign up
        </Button>
      </Link>
    </main>
  );
}
