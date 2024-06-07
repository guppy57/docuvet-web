import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { clinicStore } from "@/stores/clinic";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Bell,
  MagnifyingGlass,
  CalendarBlank,
  Record,
  UploadSimple,
  Archive,
  Microphone,
  AddressBook,
  GearSix,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import useLogout from "@/hooks/useLogout";
import { DocuVetBlackTypograhicLogo } from "@/components/svgs/logos/kdv-black-typographic";
import { DocuVetBlackIconologo } from "@/components/svgs/logos/kdv-black-icon";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getClinic } from "@/lib/clinics";
import { motion } from "framer-motion";
import AudioUploadButton from "@/components/AudioUploadButton";
import ProviderOnlyDialog from "@/components/ProviderOnlyDialog";
import RecordButton from "@/components/RecordButton";
import DownloadAppDialog from "@/components/DownloadAppDialog";
import { isMobile } from "react-device-detect";

interface NavbarProps {
  activeLink: string;
  gradientType: string;
}

export default function Navbar(props: NavbarProps): JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [account] = useAtom(accountStore);
  const [clinic, setClinic] = useAtom(clinicStore);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { performLogout } = useLogout();

  useQuery({
    queryKey: ["clinic", account.ksn],
    queryFn: async () => {
      const data = await getClinic({
        key: cookies.kreative_id_key,
      });

      setClinic({
        id: data.clinic.id,
        name: data.clinic.name,
        species: data.species,
      });

      return data;
    },
  });

  const isProvider = useMemo(() => {
    for (const role of account.roles) {
      if (role.rid === "DOCUVET_PROVIDER") {
        return true;
      }
    }

    return false;
  }, [account]);

  const handleLogout = (e: any) => {
    // prevents default button click behavior
    if (e) e.preventDefault();

    // closes the keychain using id-api
    performLogout();
  };

  return (
    <div>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="Type a command or search..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Quick links">
            <CommandItem
              className={
                props.activeLink === "docustreams" ? "hidden" : "block"
              }
            >
              <Link href="/dash/docustreams">
                <div className="flex items-center space-x-2">
                  <Microphone
                    weight="bold"
                    size={18}
                    className="text-brand-forrest"
                  />
                  <p className="text-sm font-medium">Docustreams</p>
                </div>
              </Link>
            </CommandItem>
            <CommandItem
              className={props.activeLink === "directory" ? "hidden" : "block"}
            >
              <Link href="/dash/directory">
                <div className="flex items-center space-x-2">
                  <AddressBook
                    weight="bold"
                    size={18}
                    className="text-brand-forrest"
                  />
                  <p className="text-sm font-medium">Directory</p>
                </div>
              </Link>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <div className="animated sticky backdrop-blur-lg">
        {props.gradientType === "fullPageGreen" && (
          <div className="background-gradient-green animated" />
        )}
        {props.gradientType === "regular" && (
          <div className="background-gradient animated" />
        )}
        <nav className="relative z-30 flex w-[100%] items-center justify-between p-4">
          <Link href="/dash/docustreams">
            <motion.div
              className="flex items-center"
              whileHover={{
                scale: 1.05,
                transition: { duration: 0.11 },
              }}
              whileTap={{ scale: 0.92 }}
            >
              <Link href="/dash/docustreams">
                <DocuVetBlackTypograhicLogo className="hidden h-auto w-32 xl:block" />
                <DocuVetBlackIconologo className="mr-8 block h-auto w-4 xl:hidden" />
              </Link>
            </motion.div>
          </Link>
          <div className="nav-width">
            <div>
              <div className="flex items-baseline justify-start space-x-4">
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Link
                    href="/dash/docustreams"
                    className={
                      "flex items-center space-x-1 " +
                      (props.activeLink === "docustreams"
                        ? ""
                        : "opacity-[50%]")
                    }
                  >
                    <Microphone weight="bold" className="h-auto w-6 sm:w-5" />
                    <p className="hidden text-sm font-medium sm:block">
                      Docustreams
                    </p>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Link
                    href="/dash/directory"
                    className={
                      "flex items-center space-x-1 " +
                      (props.activeLink === "customers" ? "" : "opacity-[50%]")
                    }
                  >
                    <AddressBook weight="bold" className="h-auto w-6 sm:w-5" />
                    <p className="hidden text-sm font-medium sm:block">
                      Directory
                    </p>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Link
                    href="/dash/archive"
                    className={
                      "flex items-center space-x-1 " +
                      (props.activeLink === "archive" ? "" : "opacity-[50%]")
                    }
                  >
                    <Archive weight="bold" className="h-auto w-6 sm:w-5" />
                    <p className="hidden text-sm font-medium sm:block">
                      Archive
                    </p>
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Link
                    href="/dash/settings"
                    className={
                      "flex items-center space-x-1 " +
                      (props.activeLink === "settings" ? "" : "opacity-[50%]")
                    }
                  >
                    <GearSix weight="bold" className="h-auto w-6 sm:w-5" />
                    <p className="hidden text-sm font-medium sm:block">
                      Settings
                    </p>
                  </Link>
                </motion.div>
              </div>
            </div>
            <TooltipProvider>
              <div className="flex items-center justify-end space-x-2">
                {isProvider && (
                  <AudioUploadButton>
                    <Button
                      size={"sm"}
                      variant="default"
                      className="text-xs h-6 rounded-full flex items-center justify-center"
                      animated
                    >
                      <UploadSimple
                        weight="bold"
                        size={12}
                        className="mr-1.5 text-white"
                      />
                      Upload
                    </Button>
                  </AudioUploadButton>
                )}
                {!isProvider && (
                  <ProviderOnlyDialog message="Uploading audio is currently a feature that only Providers can use. If there has been a mistake, please contact your administrator or reach us at Kreative Support.">
                    <Button
                      size={"sm"}
                      variant="default"
                      className="text-xs h-6 rounded-full flex items-center justify-center"
                      animated
                    >
                      <UploadSimple
                        weight="bold"
                        size={12}
                        className="mr-1.5 text-white"
                      />
                      Upload
                    </Button>
                  </ProviderOnlyDialog>
                )}
                {isProvider && !isMobile && <RecordButton />}
                {isProvider && isMobile && (
                  <DownloadAppDialog
                    message="For the best recording experience on
            your phone, we have a fully featured mobile app that's included with your subscription. Download it now!"
                  >
                    <Button
                      size={"sm"}
                      variant="default"
                      className="text-xs h-6 rounded-full flex items-center justify-center bg-brand-deepocean hover:bg-medicalblue-700"
                      animated
                    >
                      <Record
                        weight="bold"
                        size={12}
                        className="mr-1.5 text-white"
                      />
                      Record
                    </Button>
                  </DownloadAppDialog>
                )}
                {!isProvider && (
                  <ProviderOnlyDialog message="Recording audio is currently a feature that only Providers can use. If there has been a mistake, please contact your administrator or reach us at Kreative Support.">
                    <Button
                      size={"sm"}
                      variant="default"
                      className="text-xs h-6 rounded-full flex items-center justify-center bg-brand-deepocean hover:bg-medicalblue-700"
                      animated
                    >
                      <Record
                        weight="bold"
                        size={12}
                        className="mr-1.5 text-white"
                      />
                      Record
                    </Button>
                  </ProviderOnlyDialog>
                )}
                {/* <Tooltip>
                  <TooltipTrigger asChild>
                    <div
                      onClick={() => setOpen(true)}
                      className="hover:cursor-pointer"
                    >
                      <motion.div
                        whileHover={{
                          scale: 0.95,
                          transition: { duration: 0.1 },
                        }}
                        whileTap={{ scale: 0.92 }}
                      >
                        <MagnifyingGlass
                          weight="bold"
                          size={21}
                          className="text-neutrals-9"
                        />
                      </motion.div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent className="border-none bg-white/70 px-2 py-1 backdrop-blur-sm">
                    <p className="text-neutrals-9 text-sm font-medium">
                      Search
                    </p>
                  </TooltipContent>
                </Tooltip> */}
                {/* <Tooltip>
                  <Popover>
                    <TooltipTrigger asChild>
                      <PopoverTrigger>
                        <motion.div
                          whileHover={{
                            scale: 0.95,
                            transition: { duration: 0.1 },
                          }}
                          whileTap={{ scale: 0.92 }}
                        >
                          <Bell
                            weight="bold"
                            size={21}
                            className="text-neutrals-9"
                          />
                        </motion.div>
                      </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent className="border-none bg-white/70 px-2 py-1 backdrop-blur-sm">
                      <p className="text-neutrals-9 text-sm font-medium">
                        Notifications
                      </p>
                    </TooltipContent>
                    <PopoverContent className="mt-1 min-w-72">
                      <p className="text-neutrals-9 text-sm font-medium">
                        Notifications
                      </p>
                    </PopoverContent>
                  </Popover>
                </Tooltip> */}
                <Tooltip>
                  <Popover>
                    <TooltipTrigger asChild>
                      <PopoverTrigger>
                        <motion.div
                          whileHover={{
                            scale: 0.95,
                            transition: { duration: 0.1 },
                          }}
                          whileTap={{ scale: 0.92 }}
                        >
                          <Image
                            src={account?.profilePicture}
                            alt="Profile Picture"
                            width={48}
                            height={48}
                            className="h-auto w-6 rounded-full"
                          />
                        </motion.div>
                      </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent
                      align="end"
                      className="border-none bg-white/70 px-2 py-1 backdrop-blur-sm"
                    >
                      <p className="text-neutrals-9 text-sm font-medium">
                        Your profile
                      </p>
                    </TooltipContent>
                    <PopoverContent className="mt-1 max-w-64 z-[110]">
                      <div>
                        <div className="border-neutrals-4 flex items-start space-x-2 border-b-2 pb-2 align-top">
                          <Image
                            src={account?.profilePicture}
                            alt="Profile Picture"
                            width={32}
                            height={32}
                            className="h-5 w-5 rounded-full"
                          />
                          <div>
                            <p className="text-neutrals-13 text-sm font-bold">
                              {account.prefix === "Dr." ? "Dr. " : ""}
                              {account.firstName + " " + account.lastName}
                            </p>
                            <p className="text-neutrals-9 text-sm">
                              {clinic.name}
                            </p>
                          </div>
                        </div>
                        <div className="border-neutrals-4 flex flex-col space-y-2 border-b-2 pb-4 pt-2">
                          <Link
                            href="/dash/settings"
                            className="cursor-default text-sm font-medium"
                          >
                            <span className="cursor-pointer hover:underline">
                              View your profile
                            </span>
                          </Link>
                          <div
                            onClick={(e) => handleLogout(e)}
                            className="cursor-default text-sm font-medium"
                          >
                            <span className="cursor-pointer hover:underline">
                              Logout
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col space-y-2 pt-2">
                          <p className="text-neutrals-8 text-xs">Resources</p>
                          <Link
                            href="https://support.kreativeusa.com/docuvet"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-end text-sm font-medium hover:underline"
                          >
                            Get support
                            <ArrowUpRight
                              size={17}
                              weight="bold"
                              className="ml-1"
                            />
                          </Link>
                          {/* <Link
                        href="#"
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-medium hover:underline flex items-end"
                      >
                        Guides
                        <ArrowUpRight
                          size={17}
                          weight="bold"
                          className="ml-1"
                        />
                      </Link> */}
                          <Link
                            href="https://kreativedocuvet.com"
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-end text-sm font-medium hover:underline"
                          >
                            DocuVet homepage
                            <ArrowUpRight
                              size={17}
                              weight="bold"
                              className="ml-1"
                            />
                          </Link>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </Tooltip>
              </div>
            </TooltipProvider>
          </div>
        </nav>
      </div>
    </div>
  );
}
