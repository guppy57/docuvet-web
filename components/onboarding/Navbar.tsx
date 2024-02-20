import React from "react";
import Image from "next/image";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { DocuVetBlackTypograhicLogo } from "@/components/svgs/logos/kdv-black-typographic";
import { DocuVetBlackIconologo } from "@/components/svgs/logos/kdv-black-icon";

interface NavbarProps {
  activeLink: string;
  gradientType: string;
}

export default function Navbar(props: NavbarProps): JSX.Element {
  const [account] = useAtom(accountStore);

  return (
    <div>
      <div className="sticky backdrop-blur-lg z-10 animated">
        <div className="background-gradient animated" />
        <nav className="flex justify-between items-center p-4 z-[200] relative w-[100%]">
          <div className="flex items-center">
            <DocuVetBlackTypograhicLogo className="w-32 h-auto hidden lg:block" />
            <DocuVetBlackIconologo className="w-4 mr-8 h-auto block lg:hidden" />
          </div>
          <div className="nav-width">
            <div></div>
            <div className="flex justify-end items-center space-x-2">
              <Image
                src={account?.profilePicture}
                alt="Profile Picture"
                width={64}
                height={64}
                className="rounded-full w-6 h-auto"
              />
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
}
