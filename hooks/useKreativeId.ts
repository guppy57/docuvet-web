import useRequest from "@/hooks/useRequest";
import { useCookies } from "react-cookie";

function useKreativeId() {
  const [cookies] = useCookies(["kreative_id_key"]);
  const API = "https://id-api.kreativeusa.com";
  const AIDN = process.env.NEXT_PUBLIC_AIDN;

  const getKreativeIdAccount = async () => {
    const response = await fetch(`${API}/v1/accounts`, {
      method: "GET",
      headers: {
        "KREATIVE_ID_KEY": cookies.kreative_id_key,
        "KREATIVE_AIDN": AIDN!,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error("Failed to retrieve Kreative ID");
    }

    return await response.json();
  };

  return { getKreativeIdAccount };
}

export default useKreativeId;