import { useQuery } from "@tanstack/react-query";
import { getStreamToken } from "../lib/api";

const useStreamToken = (userId) => {
  const { data, isError } = useQuery({
    queryKey: ["streamToken", userId],
    queryFn: getStreamToken,
    enabled: Boolean(userId),
    staleTime: Infinity, // évite de reconnecter le chat ou l'appel en cours
  });

  return { token: data?.token, isError };
};

export default useStreamToken;
