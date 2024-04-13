import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { intercomStore } from "@/stores/intercom";
import {
  load as loadIntercom,
  boot as bootIntercom,
  update as updateIntercom,
} from "@/lib/intercom";

export const IntercomProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [intercom] = useAtom(intercomStore);

  if (
    typeof window !== "undefined" &&
    process.env.NEXT_PUBLIC_ENV === "production"
  ) {
    loadIntercom();
    bootIntercom({
      email: account?.email,
      name: `${account?.firstName} ${account?.lastName}`,
      user_id: account?.ksn, // same as KSN
      created_at: account?.createdAt,
      user_hash: intercom?.userHash,
    });
  }

  useEffect(() => {
    const handleRouteChange = (url: any) => {
      if (typeof window !== "undefined") {
        updateIntercom();
      }
    };

    router.events.on("routeChangeStart", handleRouteChange);

    // If the component is unmounted, unsubscribe
    // from the event with the `off` method:
    return () => {
      router.events.off("routeChangeStart", handleRouteChange);
    };
  }, [router.events]);

  return children;
};
