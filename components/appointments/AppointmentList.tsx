import AppointmentMap from "./AppointmentMap";
import ApptCardSkeleton from "@/components/appointments/ApptCardSkeleton";
import { useCookies } from "react-cookie";
import { getAppointments, getAppointmentsByUser } from "@/lib/appointments";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { motion } from "framer-motion";

interface ApptListProps {
  direction: "upcoming" | "past";
  providerFilter: string;
}

export default function AppointmentList({
  direction,
  providerFilter,
}: ApptListProps): JSX.Element {
  const [cookies] = useCookies(["kreative_id_key"]);

  // this acts as the limit for the number of days forward we go to fetch records
  // for pagination / infinite query
  const daysIncrement = process.env.NEXT_PUBLIC_ENV === "development" ? 7 : 14;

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
        start_time.getDate() - pageParam * (daysIncrement + 1) - 1
      );
      end_time.setDate(start_time.getDate() - daysIncrement);
      const temp = start_time;
      start_time = end_time;
      end_time = temp;
      start_time.setHours(0, 0, 0, 0);
      end_time.setHours(23, 59, 59, 999);
    }

    let response;

    if (providerFilter === "all") {
      response = await getAppointments({
        start_time,
        end_time,
        key: cookies.kreative_id_key,
      });
    } else {
      response = await getAppointmentsByUser({
        start_time,
        end_time,
        key: cookies.kreative_id_key,
        user_id: parseInt(providerFilter),
      });
    }

    const data = {
      appointments: response.appointments,
      startTime: start_time,
      endTime: end_time,
      lastStartTime: response.max_start_time,
      firstStartTime: response.min_start_time,
      cursor: pageParam + 1,
    };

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
    queryKey: ["appointments", direction, providerFilter],
    queryFn: async ({ pageParam }) => {
      return fetchPage(pageParam);
    },
    getNextPageParam: (lastPage: any) => {
      const endTime = new Date(lastPage?.endTime).getTime();
      const startTime = new Date(lastPage?.startTime).getTime();
      const lastStartTime = new Date(lastPage?.lastStartTime).getTime();
      const firstStartTime = new Date(lastPage?.firstStartTime).getTime();

      if (direction === "upcoming" && endTime >= lastStartTime)
        return undefined;
      else if (direction === "past" && startTime <= firstStartTime)
        return undefined;
      else return lastPage?.cursor;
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
      if (!fetching && scrollHeight - scrollTop <= clientHeight + 2500) {
        fetching = true;
        console.log("fetching next page");
        if (hasNextPage) await fetchNextPage();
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
          data?.pages.map((page: any, index: number) => (
            <AppointmentMap key={index} page={page} direction={direction} />
          ))}
        {isSuccess &&
          new Date().getTime() >
            new Date(data?.pages[0].lastStartTime).getTime() && (
            <div className="flex flex-col justify-center items-center h-96">
              <svg
                className="w-24 h-auto"
                viewBox="0 0 66 46"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M63.0865 45.0405H49.9219L58.2526 3.78L65.8899 41.6152C66.2472 43.3886 64.8957 45.0405 63.0865 45.0405Z"
                  fill="#98EAE8"
                />
                <path
                  d="M54.6585 42.2282C54.6393 42.2282 54.6202 42.2271 54.6003 42.2251C54.3119 42.1933 54.1029 41.9335 54.1351 41.6447L56.5365 19.735C56.568 19.4456 56.8215 19.238 57.1169 19.2692C57.4053 19.301 57.6143 19.5607 57.5821 19.8495L55.1807 41.7592C55.1512 42.0288 54.9238 42.2282 54.6585 42.2282Z"
                  fill="#29D19C"
                  fillOpacity="0.35"
                />
                <path
                  d="M61.4447 42.2282C61.1796 42.2282 60.9521 42.0288 60.9226 41.7592L58.5218 19.8495C58.4896 19.5607 58.6986 19.3011 58.987 19.2692C59.2816 19.2418 59.5359 19.446 59.5674 19.735L61.9681 41.6447C62.0003 41.9335 61.7913 42.1931 61.5029 42.2251C61.483 42.2271 61.4639 42.2282 61.4447 42.2282Z"
                  fill="#29D19C"
                  fillOpacity="0.35"
                />
                <path
                  d="M58.2529 3.77831L49.9188 45.0431H2.86139C1.05422 45.0431 -0.300174 43.388 0.0575951 41.6166L7.23615 6.0724C7.50572 4.7379 8.67848 3.77831 10.0399 3.77831H58.2529Z"
                  fill="#CFE9FF"
                />
                <path
                  d="M56.5729 12.0951L58.2526 3.77831H10.0397C8.6782 3.77831 7.50544 4.7379 7.23587 6.0724L6.01953 12.0951H56.5729Z"
                  fill="#2DD1D5"
                />
                <path
                  d="M19.7153 3.74637C19.7153 3.76038 19.7153 3.76744 19.7084 3.78144H18.67C18.6629 3.76744 18.6629 3.76038 18.6629 3.74637C18.6629 2.25903 17.4563 1.05237 15.9689 1.05237C14.4886 1.05237 13.2819 2.25903 13.2819 3.74637V3.78144C13.3029 5.24772 14.5027 6.43331 15.9689 6.43331C16.2636 6.43331 16.4951 6.67187 16.4951 6.95949C16.4951 7.25419 16.2636 7.48568 15.9689 7.48568C13.9203 7.48568 12.2506 5.83005 12.2295 3.78144V3.74637C12.2295 1.67683 13.9062 0 15.9689 0C18.0386 0 19.7153 1.6767 19.7153 3.74637Z"
                  fill="#626B72"
                />
                <path
                  d="M28.6246 3.74637C28.6246 3.76038 28.6246 3.76744 28.6175 3.78144H27.5792C27.5721 3.76744 27.5721 3.76038 27.5721 3.74637C27.5721 2.25903 26.3655 1.05237 24.8781 1.05237C23.3977 1.05237 22.191 2.25903 22.191 3.74637V3.78144C22.2121 5.24772 23.4118 6.43331 24.8781 6.43331C25.1728 6.43331 25.4043 6.67187 25.4043 6.95949C25.4043 7.25419 25.1728 7.48568 24.8781 7.48568C22.8295 7.48568 21.1597 5.83005 21.1387 3.78144V3.74637C21.1387 1.67683 22.8154 0 24.8781 0C26.9478 0 28.6246 1.6767 28.6246 3.74637Z"
                  fill="#626B72"
                />
                <path
                  d="M37.5346 3.74637C37.5346 3.76038 37.5346 3.76744 37.5276 3.78144H36.4892C36.4821 3.76744 36.4821 3.76038 36.4821 3.74637C36.4821 2.25903 35.2755 1.05237 33.7881 1.05237C32.3079 1.05237 31.1012 2.25903 31.1012 3.74637V3.78144C31.1223 5.24772 32.322 6.43331 33.7881 6.43331C34.0828 6.43331 34.3143 6.67187 34.3143 6.95949C34.3143 7.25419 34.0828 7.48568 33.7881 7.48568C31.7395 7.48568 30.0698 5.83005 30.0488 3.78144V3.74637C30.0488 1.67683 31.7255 0 33.7881 0C35.8578 0 37.5346 1.6767 37.5346 3.74637Z"
                  fill="#626B72"
                />
                <path
                  d="M46.4448 3.74637C46.4448 3.76038 46.4448 3.76744 46.4377 3.78144H45.3994C45.3923 3.76744 45.3923 3.76038 45.3923 3.74637C45.3923 2.25903 44.1855 1.05237 42.6983 1.05237C41.218 1.05237 40.0114 2.25903 40.0114 3.74637V3.78144C40.0324 5.24772 41.2321 6.43331 42.6983 6.43331C42.993 6.43331 43.2245 6.67187 43.2245 6.95949C43.2245 7.25419 42.993 7.48568 42.6983 7.48568C40.6497 7.48568 38.9799 5.83005 38.959 3.78144V3.74637C38.959 1.67683 40.6357 0 42.6983 0C44.761 0 46.4448 1.6767 46.4448 3.74637Z"
                  fill="#626B72"
                />
                <path
                  d="M55.3551 3.74637C55.3551 3.76038 55.3551 3.76744 55.348 3.78144H54.3096C54.3027 3.76744 54.3027 3.76038 54.3027 3.74637C54.3027 2.25903 53.0959 1.05237 51.6087 1.05237C50.1284 1.05237 48.9147 2.25903 48.9147 3.74637V3.78144C48.9357 5.24772 50.1424 6.43331 51.6087 6.43331C51.9034 6.43331 52.1349 6.67187 52.1349 6.95949C52.1349 7.25419 51.9034 7.48568 51.6087 7.48568C49.5601 7.48568 47.8834 5.83005 47.8623 3.78144V3.74637C47.8623 1.67683 49.5461 0 51.6087 0C53.6713 0 55.3551 1.6767 55.3551 3.74637Z"
                  fill="#626B72"
                />
                <path
                  d="M42.0064 40.1104C41.9687 40.1104 41.9304 40.1063 41.892 40.0981C41.6083 40.0354 41.4296 39.7544 41.4919 39.4709L46.6337 16.2022C46.6968 15.9183 46.977 15.7404 47.2613 15.8018C47.545 15.8645 47.7238 16.1454 47.6615 16.429L42.5196 39.6976C42.4655 39.9433 42.2476 40.1104 42.0064 40.1104Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M30.7581 40.1104C30.7208 40.1104 30.6823 40.1063 30.6444 40.0981C30.3604 40.0354 30.1813 39.7544 30.2439 39.4709L35.3855 16.2022C35.4486 15.9183 35.7294 15.7404 36.0131 15.8018C36.2968 15.8645 36.4756 16.1454 36.4133 16.429L31.2717 39.6976C31.217 39.9433 30.9995 40.1104 30.7581 40.1104Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M19.5022 40.1104C19.4649 40.1104 19.4265 40.1063 19.3885 40.0981C19.1046 40.0354 18.9254 39.7544 18.9881 39.4708L24.1297 16.2022C24.1928 15.9189 24.4753 15.7415 24.7569 15.8018C25.0409 15.8645 25.22 16.1454 25.1573 16.429L20.0157 39.6976C19.9612 39.9432 19.7437 40.1104 19.5022 40.1104Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M8.25419 40.1104C8.21689 40.1104 8.17842 40.1063 8.14047 40.0981C7.85651 40.0354 7.67736 39.7544 7.74004 39.4708L12.8816 16.2022C12.9447 15.9189 13.2266 15.7415 13.5088 15.8018C13.7928 15.8645 13.972 16.1454 13.9093 16.429L8.76768 39.6976C8.71324 39.9432 8.49575 40.1104 8.25419 40.1104Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M51.5239 21.6575H8.16876C7.87826 21.6575 7.64258 21.4218 7.64258 21.1313C7.64258 20.8408 7.87826 20.6051 8.16876 20.6051H51.524C51.8146 20.6051 52.0502 20.8408 52.0502 21.1313C52.0502 21.4218 51.8144 21.6575 51.5239 21.6575Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M49.3785 28.4763H6.02326C5.73275 28.4763 5.49707 28.2406 5.49707 27.9501C5.49707 27.6596 5.73275 27.4239 6.02326 27.4239H49.3785C49.669 27.4239 49.9047 27.6596 49.9047 27.9501C49.9047 28.2406 49.669 28.4763 49.3785 28.4763Z"
                  fill="#AAE3E2"
                />
                <path
                  d="M47.2326 35.2946H3.87775C3.58724 35.2946 3.35156 35.0589 3.35156 34.7684C3.35156 34.4779 3.58724 34.2422 3.87775 34.2422H47.2326C47.5231 34.2422 47.7588 34.4779 47.7588 34.7684C47.7588 35.0589 47.5231 35.2946 47.2326 35.2946Z"
                  fill="#AAE3E2"
                />
              </svg>

              <p className="text-xl font-medium tracking-tight text-gray-500 text-center w-3/4 sm:w-1/2 pt-6">
                There are no more appointments. Add a new one or take the day off!
              </p>
            </div>
          )}
      </ul>
      <div className="pt-6">
        {isFetchingNextPage && (
          <p className="py-12 text-lg font-medium text-center flex items-center justify-center">
            <span className="mr-2">Loading more appointments</span>
            <motion.span
              className="flex items-center w-5 h-5 border-2 border-white border-t-neutrals-13 rounded-full"
              animate={{ rotate: 360 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "linear",
              }}
              role="status"
            />
          </p>
        )}
        {isLoading &&
          [...Array(5)].map((_, i) => (
            <div key={i} className="pb-12">
              <ApptCardSkeleton />
            </div>
          ))}
      </div>
    </div>
  );
}
