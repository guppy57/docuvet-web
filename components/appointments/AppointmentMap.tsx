import _ from "lodash";
import ApptCard from "./ApptCard";
import getMonth from "@/lib/getMonth";
import getDay from "@/lib/getDay";
import { useCookies } from "react-cookie";
import { useQuery } from "@tanstack/react-query";
import { getProviders } from "@/lib/users";
import ApptCardSkeleton from "./ApptCardSkeleton";

function TransformedDateString({
  dateString,
}: {
  dateString: string;
}): JSX.Element {
  const date = new Date(dateString);
  const day = date.getDay();
  const _date = date.getDate();
  const month = date.getMonth();
  const actualDay = getDay(day);
  const actualMonth = getMonth(month);

  return (
    <span className="space-x-2">
      <span className="text-neutrals-13 font-medium">{`${actualMonth.substring(
        0,
        3
      )} ${_date}`}</span>
      <span className="text-neutrals-8 font-regular">{actualDay}</span>
    </span>
  );
}

function compareDates(a: string, b: string) {
  return new Date(a).getTime() - new Date(b).getTime();
}

export default function AppointmentMap({
  page,
  direction,
}: {
  page: any;
  direction: string;
}) {
  const today = new Date();
  const tomorrow = new Date();
  const yesterday = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  yesterday.setDate(yesterday.getDate() - 1);
  const [cookies] = useCookies(["kreative_id_key"]);

  const { data } = useQuery({
    queryKey: ["providers"],
    queryFn: async () => {
      const data = await getProviders({ key: cookies.kreative_id_key });
      return _.keyBy(data.providers, "ksn");
    },
  });

  page.appointments?.forEach((appointment: any) => {
    const start_time = new Date(appointment.start_time);
    const month = start_time.getMonth();
    const monthDate = `${getMonth(month).substring(
      0,
      3
    )} ${start_time.getDate()}`;

    appointment.date_info = {
      month,
      monthDate,
      year: start_time.getFullYear(),
      date: start_time.getDate(),
      day: start_time.getDay(),
      dateString: new Date(start_time.toDateString()),
    };
  });

  const groupedAppointments = _.groupBy(
    page.appointments,
    "date_info.dateString"
  );

  let groupKeys = Object.keys(groupedAppointments).sort(compareDates);

  // TODO: sort the groupKeys based on the direction here instead of assuming the appointments come in chronological order

  if (direction === "past") {
    groupKeys = _.reverse(groupKeys);
    console.log(groupKeys);
  }

  if (!data) {
    return (
      <div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="pb-12">
            <ApptCardSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (data) {
    return (
      <div className="space-y-12">
        {groupKeys.map((key) => (
          <div key={key}>
            <h2 className="text-xl mt-8 mb-6">
              {new Date(today.toDateString()).toString() == key ? (
                <span className="space-x-2">
                  <span className="text-neutrals-13 font-medium">Today</span>
                  <span className="text-neutrals-8 font-regular">
                    {getDay(today.getDay())}
                  </span>
                </span>
              ) : new Date(tomorrow.toDateString()).toString() == key ? (
                <span className="space-x-2">
                  <span className="text-neutrals-13 font-medium">Tomorrow</span>
                  <span className="text-neutrals-8 font-regular">
                    {getDay(tomorrow.getDay())}
                  </span>
                </span>
              ) : new Date(yesterday.toDateString()).toString() == key ? (
                <span className="space-x-2">
                  <span className="text-neutrals-13 font-medium">
                    Yesterday
                  </span>
                  <span className="text-neutrals-8 font-regular">
                    {getDay(yesterday.getDay())}
                  </span>
                </span>
              ) : (
                <TransformedDateString dateString={key} />
              )}
            </h2>
            <div className="space-y-10">
              {groupedAppointments[key].map((appointment: any) => (
                <ApptCard
                  key={appointment.id}
                  appt={{
                    id: appointment.id,
                    title:
                      appointment.appointment_patients[0].appointment_type
                        .title,
                    isoStartTime: appointment.start_time,
                    isoEndTime: appointment.end_time,
                    status: appointment.status,
                  }}
                  appointmentPatients={appointment.appointment_patients}
                  customer={{
                    id: appointment.customer.id,
                    firstName: appointment.customer.first_name,
                    lastName: appointment.customer.last_name,
                    avatar_bg_int: appointment.customer.avatar_bg_int,
                  }}
                  provider={data[appointment.veterinarian_id]}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }
}
