import AppointmentMap from "./AppointmentMap";
import ApptTimelineItem from "@/components/appointments/ApptCardSkeleton";
import { useCookies } from "react-cookie";
import { getAppointments } from "@/lib/appointments";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";

interface ApptListProps {
  direction: "upcoming" | "past";
}

export default function AppointmentList({
  direction,
}: ApptListProps): JSX.Element {
  const [cookies] = useCookies(["kreative_id_key"]);

  // this acts as the limit for the number of days forward we go to fetch records
  // for pagination / infinite query
  const daysIncrement = 4;

  const fetchPage = async (pageParam: number) => {
    let start_time = new Date(); // today
    let end_time = new Date();
    start_time.setHours(0, 0, 0, 0);
    end_time.setHours(23, 59, 59, 999);

    if (direction === "upcoming") {
      start_time.setDate(
        start_time.getDate() + pageParam * (daysIncrement + 1)
      );
      end_time.setDate(start_time.getDate() + daysIncrement);
    } else if (direction === "past") {
      start_time.setDate(
        start_time.getDate() - pageParam * (daysIncrement + 1)
      );
      end_time.setDate(start_time.getDate() - daysIncrement);
      const temp = start_time;
      start_time = end_time;
      end_time = temp;
    }

    const response = await getAppointments({
      start_time,
      end_time,
      key: cookies.kreative_id_key,
    });

    console.log(response);

    const data = { appointments: response.appointments, cursor: pageParam + 1 };

    return data;
  };

  const {
    data,
    isSuccess,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["appointments"],
    queryFn: async ({ pageParam }) => {
      return fetchPage(pageParam);
    },
    getNextPageParam: (lastPage: any, pages: any) => {
      const min_start_time = lastPage?.min_start_time;
      const max_start_time = lastPage?.max_start_time;

      if (lastPage?.appointments.length <= 0) return undefined;

      return lastPage?.cursor;
    },
    initialPageParam: 0,
  });

  useEffect(() => {
    let fetching = false;
    const onScroll = async (event: any) => {
      // gets different variable to measure and track scrolling on the DOM
      const { scrollHeight, scrollTop, clientHeight } =
        event.target.scrollingElement;

      // if the user is at the bottom of the page and react-query is not fetching
      if (!fetching && scrollHeight - scrollTop <= clientHeight + 100) {
        fetching = true;
        console.log("fetching next page");
        if (hasNextPage || true) await fetchNextPage();
        fetching = false;
      }
    };

    // adds the onScroll event listener to the window
    window.addEventListener("scroll", onScroll);
    // removes the onScroll event listener as a cleanup function
    return () => window.removeEventListener("scroll", onScroll);
  }, [fetchNextPage, hasNextPage]);

  return (
    <div>
      <ul role="list" className="space-y-10">
        {isSuccess &&
          data?.pages.length > 0 &&
          data?.pages.map((page: any, index: number) => (
            <AppointmentMap key={index} page={page} direction={direction} />
          ))}
        {isSuccess && data?.pages.length <= 0 && (
          <div className="flex justify-center items-center h-96">
            <p className="text-2xl font-bold text-gray-500">No appointments</p>
          </div>
        )}
      </ul>
      <div className="pt-6">
        {isFetchingNextPage && (
          <p className="py-12 text-lg font-medium text-center">
            Loading more appointmentss..
          </p>
        )}
        {isLoading &&
          [...Array(5)].map((_, i) => (
            <div key={i} className="pb-12">
              <ApptTimelineItem />
            </div>
          ))}
      </div>
    </div>
  );
}
