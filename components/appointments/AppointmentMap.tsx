import _ from "lodash";
import ApptCard from "./ApptCard";
import getMonth from "@/lib/getMonth";
import getDay from "@/lib/getDay";

export default function AppointmentMap({ page }: { page: any }): JSX.Element {
  console.log(page);
  const today = new Date();
  const todayMonthDate = `${getMonth(today.getMonth()).substring(
    0,
    3
  )} ${today.getDate()}`;
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowMonthDate = `${getMonth(tomorrow.getMonth()).substring(
    0,
    3
  )} ${tomorrow.getDate()}`;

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
    };
  });

  const groupedAppointments = _.groupBy(
    page.appointments,
    "date_info.monthDate"
  );

  console.log(groupedAppointments);

  return (
    <div className="space-y-12">
      {Object.keys(groupedAppointments).map((key) => (
        <div key={key}>
          <h2 className="text-xl mt-8 mb-6">
            {todayMonthDate == key ? (
              <span className="space-x-2">
                <span className="text-neutrals-13 font-medium">Today</span>
                <span className="text-neutrals-8 font-regular">
                  {getDay(today.getDay())}
                </span>
              </span>
            ) : tomorrowMonthDate == key ? (
              <span className="space-x-2">
                <span className="text-neutrals-13 font-medium">Tomorrow</span>
                <span className="text-neutrals-8 font-regular">
                  {getDay(tomorrow.getDay())}
                </span>
              </span>
            ) : (
              <span className="space-x-2">
                <span className="text-neutrals-13 font-medium">{`${key}`}</span>
                {/* <span className="text-neutrals-8 font-regular">{`${groupedAppointments[key].date_info.day}`}</span> */}
              </span>
            )}
          </h2>
          <div className="space-y-10">
            {groupedAppointments[key].map((appointment: any) => (
              <ApptCard
                key={appointment.id}
                appt={{
                  id: appointment.id,
                  title:
                    appointment.appointment_patients[0].appointment_type.title,
                  isoStartTime: appointment.start_time,
                  isoEndTime: appointment.end_time,
                  status: appointment.status,
                }}
                appointmentPatients={appointment.appointment_patients}
                customer={{
                  firstName: appointment.customer.first_name,
                  lastName: appointment.customer.last_name,
                  avatar_bg_int: appointment.customer.avatar_bg_int,
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
