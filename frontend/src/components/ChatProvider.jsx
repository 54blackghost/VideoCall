import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { StreamChat } from "stream-chat";
import toast from "react-hot-toast";

import { ChatConnectionContext } from "../context/chat";
import useAuthUser from "../hooks/useAuthUser";
import useStreamToken from "../hooks/useStreamToken";
import { getMessagePreview, getOtherMember } from "../lib/chat";
import MessageToast from "./MessageToast";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const NEW_MESSAGE_EVENTS = ["message.new", "notification.message_new"];
const UNREAD_EVENTS = [
  ...NEW_MESSAGE_EVENTS,
  "message.read",
  "message.deleted",
  "notification.mark_read",
  "notification.mark_unread",
];

const getUnreadChats = (client) =>
  Object.values(client.activeChannels)
    .filter((channel) => channel.countUnread() > 0)
    .map((channel) => {
      const other = getOtherMember(channel, client.userID);
      return {
        id: other?.id,
        name: other?.name,
        image: other?.image,
        count: channel.countUnread(),
        text: getMessagePreview(channel.state.messages.at(-1)),
      };
    })
    .filter((chat) => chat.id);

// Garde une seule connexion Stream ouverte sur toutes les pages, pour être
// prévenu des nouveaux messages même en dehors du chat.
const ChatProvider = ({ children }) => {
  const { authUser } = useAuthUser();
  const { token, isError: tokenFailed } = useStreamToken(authUser?._id);

  const [client, setClient] = useState(null);
  const [connectionFailed, setConnectionFailed] = useState(false);
  const [unreadChats, setUnreadChats] = useState([]);

  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Lu par les écouteurs Stream sans devoir se reconnecter à chaque page
  const routerRef = useRef({ navigate, pathname });
  useEffect(() => {
    routerRef.current = { navigate, pathname };
  }, [navigate, pathname]);

  const userId = authUser?._id;
  const userName = authUser?.fullName;
  const userImage = authUser?.profilePic;

  useEffect(() => {
    if (!token || !userId) return;

    let cancelled = false;
    setConnectionFailed(false);

    const chatClient = new StreamChat(STREAM_API_KEY);

    const refreshUnread = () => {
      if (!cancelled) setUnreadChats(getUnreadChats(chatClient));
    };

    const notify = ({ user, message }) => {
      const chatPath = `/chat/${user.id}`;
      const isReading =
        routerRef.current.pathname === chatPath && !document.hidden;

      if (isReading) return;

      const openChat = () => routerRef.current.navigate(chatPath);
      const text = getMessagePreview(message);

      // Même id : plusieurs messages d'un ami ne remplissent pas l'écran
      toast.custom(
        (t) => (
          <MessageToast
            user={user}
            text={text}
            isVisible={t.visible}
            onOpen={() => {
              toast.dismiss(t.id);
              openChat();
            }}
            onClose={() => toast.dismiss(t.id)}
          />
        ),
        { id: `message-${user.id}`, duration: 6000, position: "top-right" }
      );

      if (
        document.hidden &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        try {
          const notification = new Notification(user.name || "Streamify", {
            body: text,
            icon: user.image,
            tag: user.id,
          });
          notification.onclick = () => {
            window.focus();
            openChat();
            notification.close();
          };
        } catch {
          // Chrome Android interdit `new Notification` : le toast suffit
        }
      }
    };

    const subscription = chatClient.on(async (event) => {
      if (cancelled || !UNREAD_EVENTS.includes(event.type)) return;

      if (
        NEW_MESSAGE_EVENTS.includes(event.type) &&
        event.message?.user &&
        event.message.user.id !== userId
      ) {
        notify({ user: event.message.user, message: event.message });
      }

      // Nouvelle conversation : on la suit pour connaître ses non-lus
      if (event.type === "notification.message_new" && event.channel_id) {
        try {
          await chatClient
            .channel(event.channel_type, event.channel_id)
            .watch();
        } catch (error) {
          console.error("Error watching new channel", error);
        }
      }

      refreshUnread();
    });

    const connect = async () => {
      try {
        await chatClient.connectUser(
          { id: userId, name: userName, image: userImage },
          token
        );
        if (cancelled) return;
        setClient(chatClient);
      } catch (error) {
        if (cancelled) return;
        console.error("Error connecting to chat", error);
        setConnectionFailed(true);
        return;
      }

      try {
        await chatClient.queryChannels(
          { type: "messaging", members: { $in: [userId] } },
          { last_message_at: -1 },
          { watch: true, state: true, presence: true, limit: 30 }
        );
        refreshUnread();
      } catch (error) {
        console.error("Error loading conversations", error);
      }
    };

    const connecting = connect();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
      setClient(null);
      setUnreadChats([]);
      connecting
        .then(() => chatClient.disconnectUser())
        .catch((error) => console.error("Error disconnecting chat", error));
    };
  }, [token, userId, userName, userImage]);

  const unreadTotal = unreadChats.reduce((sum, chat) => sum + chat.count, 0);

  useEffect(() => {
    document.title = unreadTotal ? `(${unreadTotal}) Streamify` : "Streamify";
    return () => {
      document.title = "Streamify";
    };
  }, [unreadTotal]);

  const value = useMemo(
    () => ({
      client,
      hasFailed: connectionFailed || tokenFailed,
      unreadChats,
    }),
    [client, connectionFailed, tokenFailed, unreadChats]
  );

  return (
    <ChatConnectionContext.Provider value={value}>
      {children}
    </ChatConnectionContext.Provider>
  );
};

export default ChatProvider;
