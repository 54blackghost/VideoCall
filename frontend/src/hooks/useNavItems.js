import { useLocation } from "react-router-dom";
import { BellIcon, HomeIcon, MessageSquareIcon, UsersIcon } from "lucide-react";
import useNotifications from "./useNotifications";

// Liens communs à la sidebar (ordinateur) et à la barre du bas (mobile)
const useNavItems = () => {
  const { pathname } = useLocation();
  const { unreadMessages, total } = useNotifications();

  return [
    { to: "/", label: "Home", Icon: HomeIcon },
    { to: "/friends", label: "Friends", Icon: UsersIcon },
    { to: "/chat", label: "Messages", Icon: MessageSquareIcon, badge: unreadMessages },
    { to: "/notifications", label: "Notifications", Icon: BellIcon, badge: total },
  ].map((item) => ({
    ...item,
    isActive: item.to === "/" ? pathname === "/" : pathname.startsWith(item.to),
  }));
};

export default useNavItems;
