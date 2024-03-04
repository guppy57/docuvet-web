interface CalendarIconProps {
  month: string;
  day: number;
}

export default function CalendarIcon(props: CalendarIconProps) {
  return (
    <div className="border-2 border-[#64BDA3] rounded-xl">
      <div className="py-1 px-3.5 bg-[#64BDA3] text-white text-center font-medium text-[13px] rounded-t-lg">
        {props.month.toUpperCase()}
      </div>
      <div className="text-center font-bold text-xl text-neutrals-10">
        {props.day}
      </div>
    </div>
  );
}
