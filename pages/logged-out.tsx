import Head from "next/head";
import Link from "next/link";

export default function LoggedOut() {
  return (
    <>
      <Head>
        <title>Logged out | Kreative DocuVet</title>
        <meta
          name="description"
          content="First-class authentication for Kreative."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <main>
        <h1 className="pt-12 pb-3 text-center text-2xl">
          You have been logged out!
        </h1>
      </main>
    </>
  );
}
