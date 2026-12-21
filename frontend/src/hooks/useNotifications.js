import { useQuery } from "@tanstack/react-query";
import { useChatConnection } from "../context/chat";
import { getFriendRequest } from "../lib/api";

// Tout ce que la cloche et la page Notifications doivent afficher
const useNotifications = () => {
  const { unreadChats } = useChatConnection();

  const { data, isLoading } = useQuery({
    queryKey: ["friendRequests"],
    queryFn: getFriendRequest,
    refetchInterval: 60 * 1000,
  });

  const incomingRequests = data?.incomingReqs || [];
  const unreadMessages = unreadChats.reduce((sum, chat) => sum + chat.count, 0);

  return {
    isLoading,
    unreadChats,
    unreadMessages,
    incomingRequests,
    acceptedRequests: data?.acceptedReqs || [],
    total: unreadMessages + incomingRequests.length,
  };
};

export default useNotifications;
