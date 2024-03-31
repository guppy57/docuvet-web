import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import IDocuStream from "@/types/IDocuStream";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowsDownUp,
  DotsThree,
  Headset,
  Notepad,
  EnvelopeSimple,
  TrashSimple,
  PencilSimpleLine,
} from "@phosphor-icons/react/dist/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogOverlay,
  DialogPortal,
} from "@/components/ui/dialog2";
import getMonth from "@/lib/getMonth";
import DSProvider from "./DSProvider";

function getFormattedMinutes(minutes: number): string {
  if (minutes < 10) {
    return `0${minutes}`;
  }
  return minutes.toString();
}

export const columns: ColumnDef<IDocuStream>[] = [
  {
    accessorKey: "title",
    sortingFn: (a, b) => {
      // compare dates
      return (
        new Date(a.original.start_time).getTime() -
        new Date(b.original.start_time).getTime()
      );
    },
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-start">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Title and timestamps
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      const docustream = row.original;
      const start_time = new Date(docustream.start_time);
      const hours = start_time.getHours();
      const minutes = start_time.getMinutes();
      const month = start_time.getMonth();
      const date = start_time.getDate();
      const ampm = hours >= 12 ? "pm" : "am";
      const hours12 = hours > 12 ? hours - 12 : hours;
      const startTime = `${hours12}:${getFormattedMinutes(minutes)} ${ampm}`;
      const monthDate = getMonth(month).substring(0, 3);

      const end_time = docustream.time_uploaded;
      let endTime, endHours, endMinutes, endAmpm, endHours12, endTimeFormatted;
      if (end_time) {
        endTime = new Date(end_time);
        endHours = endTime.getHours();
        endMinutes = endTime.getMinutes();
        endAmpm = endHours >= 12 ? "pm" : "am";
        endHours12 = endHours > 12 ? endHours - 12 : endHours;
        endTimeFormatted = `${endHours12}:${getFormattedMinutes(
          endMinutes
        )} ${endAmpm}`;
      }

      const sec = docustream.length;

      return (
        <div className="flex justify-start items-center space-x-2.5">
          <svg
            viewBox="0 0 33 42"
            fill="none"
            className="h-14 w-auto drop-shadow-md"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g filter="url(#filter0_i_1082_906)">
              <path
                d="M0 4C0 2.89543 0.895431 2 2 2H23.55L31.4 9.85V39.25C31.4 40.3546 30.5046 41.25 29.4 41.25H2C0.89543 41.25 0 40.3546 0 39.25V4Z"
                fill="white"
              />
            </g>
            <path
              d="M0.15 4C0.15 2.97827 0.978273 2.15 2 2.15H23.4879L31.25 9.91213V39.25C31.25 40.2717 30.4217 41.1 29.4 41.1H2C0.978273 41.1 0.15 40.2717 0.15 39.25V4Z"
              stroke="#E5E5E5"
              stroke-width="0.3"
            />
            <g filter="url(#filter1_d_1082_906)">
              <path d="M23.5 10V2L31.5 10H23.5Z" fill="#FBFBFB" />
              <path
                d="M23.6 9.9V2.24142L31.2586 9.9H23.6Z"
                stroke="#F3F3F3"
                stroke-width="0.2"
              />
            </g>
            <path
              d="M18.598 14.0933C18.4433 14.0176 18.2705 13.9869 18.0992 14.0047C17.9278 14.0225 17.765 14.0879 17.629 14.1937L12.3587 18.2927H8.99481C8.58818 18.2927 8.19821 18.4543 7.91067 18.7418C7.62314 19.0293 7.46161 19.4193 7.46161 19.8259V24.7322C7.46161 25.1388 7.62314 25.5288 7.91067 25.8163C8.19821 26.1039 8.58818 26.2654 8.99481 26.2654H12.3587L17.629 30.3644C17.765 30.4702 17.9279 30.5357 18.0992 30.5534C18.2705 30.5712 18.4433 30.5405 18.5981 30.4649C18.7528 30.3892 18.8832 30.2716 18.9744 30.1255C19.0656 29.9794 19.114 29.8107 19.114 29.6384V14.9197C19.1139 14.7474 19.0656 14.5787 18.9744 14.4326C18.8832 14.2865 18.7528 14.1689 18.598 14.0933ZM9.30145 20.1326H11.7546V24.4255H9.30145V20.1326ZM17.2741 27.7572L13.5944 24.8955V19.6626L17.2741 16.8009V27.7572ZM22.7936 22.2791C22.7938 23.1008 22.4939 23.8943 21.9504 24.5106C21.8704 24.6012 21.7734 24.6752 21.6649 24.7283C21.5564 24.7814 21.4385 24.8127 21.3179 24.8202C21.1973 24.8278 21.0764 24.8115 20.9621 24.7723C20.8478 24.7331 20.7424 24.6718 20.6518 24.5919C20.5612 24.512 20.4872 24.415 20.4341 24.3064C20.3809 24.1979 20.3497 24.08 20.3422 23.9594C20.3346 23.8388 20.3509 23.7179 20.3901 23.6036C20.4293 23.4893 20.4906 23.3839 20.5705 23.2933C20.8169 23.0133 20.9529 22.6532 20.9529 22.2802C20.9529 21.9072 20.8169 21.5471 20.5705 21.2671C20.4173 21.0831 20.342 20.8465 20.3605 20.6077C20.3789 20.369 20.4898 20.1468 20.6695 19.9885C20.8492 19.8302 21.0835 19.7482 21.3227 19.7599C21.5619 19.7716 21.787 19.8762 21.9504 20.0513C22.4934 20.6664 22.7933 21.4586 22.7936 22.2791ZM25.86 22.2791C25.861 23.8632 25.2771 25.3919 24.2203 26.572C24.0576 26.7539 23.8294 26.8637 23.5858 26.8773C23.3422 26.8909 23.1031 26.8071 22.9213 26.6445C22.7394 26.4818 22.6296 26.2536 22.616 26.01C22.6024 25.7664 22.6862 25.5273 22.8488 25.3455C23.6031 24.5022 24.0201 23.4105 24.0201 22.2791C24.0201 21.1477 23.6031 20.0559 22.8488 19.2126C22.765 19.1232 22.6999 19.0179 22.6573 18.9029C22.6148 18.788 22.5956 18.6657 22.601 18.5432C22.6064 18.4207 22.6362 18.3006 22.6887 18.1898C22.7412 18.079 22.8153 17.9798 22.9066 17.8981C22.998 17.8163 23.1047 17.7536 23.2206 17.7137C23.3366 17.6738 23.4593 17.6575 23.5816 17.6657C23.7039 17.6739 23.8233 17.7065 23.9329 17.7615C24.0424 17.8165 24.1399 17.8929 24.2195 17.9861C25.2766 19.1661 25.8608 20.6948 25.86 22.2791Z"
              fill="url(#paint0_linear_1082_906)"
            />
            <defs>
              <filter
                id="filter0_i_1082_906"
                x="0"
                y="2"
                width="31.4"
                height="39.25"
                filterUnits="userSpaceOnUse"
                color-interpolation-filters="sRGB"
              >
                <feFlood floodOpacity="0" result="BackgroundImageFix" />
                <feBlend
                  mode="normal"
                  in="SourceGraphic"
                  in2="BackgroundImageFix"
                  result="shape"
                />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset />
                <feGaussianBlur stdDeviation="2" />
                <feComposite
                  in2="hardAlpha"
                  operator="arithmetic"
                  k2="-1"
                  k3="1"
                />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.508311 0 0 0 0 0.508311 0 0 0 0 0.508311 0 0 0 0.25 0"
                />
                <feBlend
                  mode="normal"
                  in2="shape"
                  result="effect1_innerShadow_1082_906"
                />
              </filter>
              <filter
                id="filter1_d_1082_906"
                x="21"
                y="0.5"
                width="12"
                height="12"
                filterUnits="userSpaceOnUse"
                colorInterpolationFilters="sRGB"
              >
                <feFlood floodOpacity="0" result="BackgroundImageFix" />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset dx="-0.5" dy="0.5" />
                <feGaussianBlur stdDeviation="1" />
                <feComposite in2="hardAlpha" operator="out" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0.487774 0 0 0 0 0.487774 0 0 0 0 0.487774 0 0 0 0.25 0"
                />
                <feBlend
                  mode="normal"
                  in2="BackgroundImageFix"
                  result="effect1_dropShadow_1082_906"
                />
                <feBlend
                  mode="normal"
                  in="SourceGraphic"
                  in2="effect1_dropShadow_1082_906"
                  result="shape"
                />
              </filter>
              <linearGradient
                id="paint0_linear_1082_906"
                x1="16.6608"
                y1="13.9998"
                x2="16.6608"
                y2="30.5583"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#076448" />
                <stop offset="1" stopColor="#086268" />
              </linearGradient>
            </defs>
          </svg>
          <div className="flex flex-col flex-wrap">
            <h3 className="text-neutrals-13 font-bold text-[17px] tracking-tight pb-0.5">
              {docustream.title}
            </h3>
            <p className="text-neutrals-7 font-medium text-[15px]">
              <span className="text-neutrals-13">{`${monthDate} ${date}`}</span>{" "}
              from <span className="text-neutrals-13">{startTime}</span>{" "}
              {end_time && (
                <span>
                  → <span className="text-neutrals-13">{endTimeFormatted}</span>
                </span>
              )}{" "}
              {sec && (
                <span>
                  ·{" "}
                  <span className="text-neutrals-13">{`
                    ${Math.floor(sec / 60)}m ${sec % 60}s
                  `}</span>
                </span>
              )}
            </p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    header: ({ column }) => {
      return (
        <div className="flex items-center justify-end">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className=""
          >
            Note type
            <ArrowsDownUp className="ml-2 h-4 w-4" />
          </Button>
        </div>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex flex-col items-end space-y-1">
          {row.original.appointment_type?.title && (
            <p className="text-[16px] font-bold text-seafoam-700">
              <span className="font-normal text-neutrals-7">for</span>{" "}
              {row.original.appointment_type?.title}
            </p>
          )}
          <DSProvider provider_id={row.original.provider_id} />
        </div>
      );
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => {
      return (
        <Dialog>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <DotsThree weight="bold" className="h-6 w-6" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px] font-medium">
              <DropdownMenuLabel>Manage</DropdownMenuLabel>
              <DialogTrigger className="w-full">
                <DropdownMenuItem className="hover:cursor-pointer text-seafoam-700">
                  <PencilSimpleLine weight="bold" className="h-5 w-5 mr-2" />
                  Edit DocuStream
                </DropdownMenuItem>
              </DialogTrigger>
              <DropdownMenuItem className="hover:cursor-pointer text-red-600">
                <TrashSimple weight="bold" className="h-5 w-5 mr-2" />
                Delete DocuStream
              </DropdownMenuItem>
              {row.original.status === "Ready" ||
              row.original.status === "Completed" ? (
                <div>
                  <DropdownMenuSeparator />
                  <Link
                    href={`/dash/docustreams/${row.original.id}?tab=transcript`}
                  >
                    <DropdownMenuItem className="hover:cursor-pointer">
                      <Headset weight="bold" className="h-5 w-5 mr-2" />
                      View transcript
                    </DropdownMenuItem>
                  </Link>
                  <Link href={`/dash/docustreams/${row.original.id}?tab=notes`}>
                    <DropdownMenuItem className="hover:cursor-pointer">
                      <Notepad weight="bold" className="h-5 w-5 mr-2" />
                      View notes
                    </DropdownMenuItem>
                  </Link>
                  <Link href={`/dash/docustreams/${row.original.id}?tab=email`}>
                    <DropdownMenuItem className="hover:cursor-pointer">
                      <EnvelopeSimple weight="bold" className="h-5 w-5 mr-2" />
                      View client email
                    </DropdownMenuItem>
                  </Link>
                </div>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
          <DialogPortal>
            <DialogOverlay />
            <DialogContent
              className=""
              onInteractOutside={(e) => {
                e.preventDefault();
              }}
            >
              Hello
            </DialogContent>
          </DialogPortal>
        </Dialog>
      );
    },
  },
];
