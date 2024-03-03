import React from "react";
import Image from "next/image";
import Link from "next/link";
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
  House,
  Stethoscope,
  AddressBook,
  GearSix,
  ArrowUpRight,
} from "@phosphor-icons/react/dist/ssr";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import useLogout from "@/hooks/useLogout";
import { DocuVetBlackTypograhicLogo } from "@/components/svgs/logos/kdv-black-typographic";
import { DocuVetBlackIconologo } from "@/components/svgs/logos/kdv-black-icon";
import { useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { getClinic } from "@/lib/clinics";
import { motion } from "framer-motion";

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
      });

      return data;
    },
  });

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
                props.activeLink === "appointments" ? "hidden" : "block"
              }
            >
              <Link href="/dash/appointments">
                <div className="flex items-center space-x-2">
                  <House
                    weight="bold"
                    size={18}
                    className="text-brand-forrest"
                  />
                  <p className="text-sm font-medium">Appointments</p>
                </div>
              </Link>
            </CommandItem>
            <CommandItem
              className={props.activeLink === "customers" ? "hidden" : "block"}
            >
              <Link href="/dash/customers">
                <div className="flex items-center space-x-2">
                  <AddressBook
                    weight="bold"
                    size={18}
                    className="text-brand-forrest"
                  />
                  <p className="text-sm font-medium">Customers</p>
                </div>
              </Link>
            </CommandItem>
            <CommandItem
              className={props.activeLink === "patients" ? "hidden" : "block"}
            >
              <Link href="/dash/patients">
                <div className="flex items-center space-x-2">
                  <Stethoscope
                    weight="bold"
                    size={18}
                    className="text-brand-forrest"
                  />
                  <p className="text-sm font-medium">Patients</p>
                </div>
              </Link>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <div className="sticky backdrop-blur-lg z-10 animated">
        {props.gradientType === "fullPageGreen" && (
          <div className="background-gradient-green animated" />
        )}
        {props.gradientType === "regular" && (
          <div className="background-gradient animated" />
        )}
        <nav className="flex justify-between items-center p-4 z-[200] relative w-[100%]">
          <Link href="/dash/appointments">
            <motion.div
              className="flex items-center"
              whileHover={{
                scale: 1.05,
                transition: { duration: 0.11 },
              }}
              whileTap={{ scale: 0.92 }}
            >
              <Link href="/dash/appointments">
                <DocuVetBlackTypograhicLogo className="w-32 h-auto hidden lg:block" />
                <DocuVetBlackIconologo className="w-4 mr-8 h-auto block lg:hidden" />
              </Link>
            </motion.div>
          </Link>
          <div className="nav-width">
            <div>
              <div className="flex justify-start items-baseline space-x-4">
                <motion.div
                  whileHover={{
                    scale: 0.97,
                    transition: { duration: 0.1 },
                  }}
                  whileTap={{ scale: 0.92 }}
                >
                  <Link
                    href="/dash/appointments"
                    className={
                      "flex space-x-1 items-center " +
                      (props.activeLink === "appointments"
                        ? ""
                        : "opacity-[50%]")
                    }
                  >
                    <House weight="bold" className="w-6 sm:w-5 h-auto" />
                    <p className="text-sm font-medium hidden sm:block">
                      Appointments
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
                    href="/dash/customers"
                    className={
                      "flex space-x-1 items-center " +
                      (props.activeLink === "customers" ? "" : "opacity-[50%]")
                    }
                  >
                    <AddressBook weight="bold" className="w-6 sm:w-5 h-auto" />
                    <p className="text-sm font-medium hidden sm:block">
                      Customers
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
                    href="/dash/patients"
                    className={
                      "flex space-x-1 items-center " +
                      (props.activeLink === "patients" ? "" : "opacity-[50%]")
                    }
                  >
                    <Stethoscope weight="bold" className="w-6 sm:w-5 h-auto" />
                    <p className="text-sm font-medium hidden sm:block">
                      Patients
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
                      "flex space-x-1 items-center " +
                      (props.activeLink === "settings" ? "" : "opacity-[50%]")
                    }
                  >
                    <GearSix weight="bold" className="w-6 sm:w-5 h-auto" />
                    <p className="text-sm font-medium hidden sm:block">
                      Settings
                    </p>
                  </Link>
                </motion.div>
              </div>
            </div>
            <TooltipProvider>
              <div className="flex justify-end items-center space-x-2">
                <Tooltip>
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
                  <TooltipContent className="py-1 px-2 bg-white/70 backdrop-blur-sm border-none">
                    <p className="text-sm text-neutrals-9 font-medium">
                      Search
                    </p>
                  </TooltipContent>
                </Tooltip>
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
                          <Bell
                            weight="bold"
                            size={21}
                            className="text-neutrals-9"
                          />
                        </motion.div>
                      </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent className="py-1 px-2 bg-white/70 backdrop-blur-sm border-none">
                      <p className="text-sm text-neutrals-9 font-medium">
                        Notifications
                      </p>
                    </TooltipContent>
                    <PopoverContent className="min-w-72 mt-1">
                      <p className="text-sm text-neutrals-9 font-medium">
                        Notifications
                      </p>
                    </PopoverContent>
                  </Popover>
                </Tooltip>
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
                            className="rounded-full w-6 h-auto"
                          />
                        </motion.div>
                      </PopoverTrigger>
                    </TooltipTrigger>
                    <TooltipContent
                      align="end"
                      className="py-1 px-2 bg-white/70 backdrop-blur-sm border-none"
                    >
                      <p className="text-sm text-neutrals-9 font-medium">
                        Your profile
                      </p>
                    </TooltipContent>
                    <PopoverContent className="max-w-64 mt-1">
                      <div>
                        <div className="flex space-x-2 align-top items-start border-b-2 border-neutrals-4 pb-2">
                          <Image
                            src={account?.profilePicture}
                            alt="Profile Picture"
                            width={32}
                            height={32}
                            className="rounded-full w-5 h-5"
                          />
                          <div>
                            <p className="text-sm text-neutrals-13 font-bold">
                              {account.prefix === "Dr." ? "Dr. " : ""}
                              {account.firstName + " " + account.lastName}
                            </p>
                            <p className="text-sm text-neutrals-9">
                              {clinic.name}
                            </p>
                          </div>
                        </div>
                        <div className="pt-2 pb-4 flex flex-col space-y-2 border-b-2 border-neutrals-4">
                          <Link
                            href="/dash/settings"
                            className="text-sm font-medium cursor-default"
                          >
                            <span className="hover:underline cursor-pointer">
                              View your profile
                            </span>
                          </Link>
                          <div
                            onClick={(e) => handleLogout(e)}
                            className="text-sm font-medium cursor-default"
                          >
                            <span className="hover:underline cursor-pointer">
                              Logout
                            </span>
                          </div>
                        </div>
                        <div className="pt-2 flex flex-col space-y-2">
                          <p className="text-xs text-neutrals-8">Resources</p>
                          <Link
                            href="https://support.kreativeusa.com/docuvet"
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-medium hover:underline flex items-end"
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
                            className="text-sm font-medium hover:underline flex items-end"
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
