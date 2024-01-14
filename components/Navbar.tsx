import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { Bell, MagnifyingGlass, House, Stethoscope, AddressBook, GearSix } from "@phosphor-icons/react/dist/ssr";


interface NavbarProps {
  activeLink: string;
}

export default function Navbar(props: NavbarProps): JSX.Element {
  const [account] = useAtom(accountStore);

  return (
    <div className="grid grid-cols-7 py-4 px-4">
      <div className="col-span-2">
        <Image
          src="https://res.cloudinary.com/dlazo25rt/image/upload/v1705251800/kreativedocuvet.com/kdv-black_tn73oi.png"
          alt="Kreative DocuVet Black Logo"
          width={955}
          height={128}
          className="w-32 h-auto"
        />
      </div>
      <div className="col-span-3 flex justify-start items-center space-x-4">
        <Link
          href="/dash/appointments"
          className={
            "flex space-x-1 items-center " +
            (props.activeLink === "appointments" ? "" : "opacity-[50%]")
          }
        >
          <House weight="bold" size={18} />
          <p className="text-sm font-medium">Appointments</p>
        </Link>
        <Link
          href="/dash/customers"
          className={
            "flex space-x-1 items-center " +
            (props.activeLink === "customers" ? "" : "opacity-[50%]")
          }
        >
          <AddressBook weight="bold" size={18} />
          <p className="text-sm font-medium">Customers</p>
        </Link>
        <Link
          href="/dash/patients"
          className={
            "flex space-x-1 items-center " +
            (props.activeLink === "patients" ? "" : "opacity-[50%]")
          }
        >
          <Stethoscope weight="bold" size={18} />
          <p className="text-sm font-medium">Patients</p>
        </Link>
        <Link
          href="/dash/settings"
          className={
            "flex space-x-1 items-center " +
            (props.activeLink === "settings" ? "" : "opacity-[50%]")
          }
        >
          <GearSix weight="bold" size={18} />
          <p className="text-sm font-medium">Settings</p>
        </Link>
      </div>
      <div className="col-span-2 flex justify-end items-center space-x-2">
        <MagnifyingGlass weight="bold" size={21} className="text-neutrals-9" />
        <Bell weight="bold" size={21} className="text-neutrals-9" />
        <Image
          src={account?.profilePicture}
          alt="Profile Picture"
          width={64}
          height={64}
          className="rounded-full w-6 h-auto"
        />
      </div>
    </div>
  );
}
