import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { BellIcon, MessageSquareIcon, UserCheckIcon } from "lucide-react";

import Avatar from "../components/Avatar";
import CountBadge from "../components/CountBadge";
import NoNotificationsFound from "../components/NoNotificationsFound";
import useNotifications from "../hooks/useNotifications";
import { acceptFriendRequest } from "../lib/api";
import { capitialize, getErrorMessage } from "../lib/utils";

const Section = ({ Icon, title, count, children }) => (
  <section className="space-y-4">
    <h2 className="text-xl font-semibold flex items-center gap-2">
      <Icon className="size-5 text-primary" />
      {title}
      <CountBadge count={count} />
    </h2>
    <div className="space-y-3">{children}</div>
  </section>
);

const ROW =
  "flex flex-wrap items-center gap-3 rounded-xl bg-base-200 p-4 shadow-sm";

const canAskPermission = () =>
  "Notification" in window && Notification.permission === "default";

const NotificationsPage = () => {
  const queryClient = useQueryClient();
  const { isLoading, unreadChats, unreadMessages, incomingRequests, acceptedRequests } =
    useNotifications();

  const [showPermission, setShowPermission] = useState(canAskPermission);

  const { mutate: acceptRequestMutation, isPending } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["friendRequests"] });
      queryClient.invalidateQueries({ queryKey: ["friends"] });
      queryClient.invalidateQueries({ queryKey: ["recommendedUsers"] });
      // demander un token enregistre aussi les nouveaux amis côté Stream
      queryClient.invalidateQueries({ queryKey: ["streamToken"] });
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not accept the friend request."));
    },
  });

  const handleEnable = async () => {
    await Notification.requestPermission();
    setShowPermission(canAskPermission());
  };

  const isEmpty =
    !unreadChats.length && !incomingRequests.length && !acceptedRequests.length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-4xl space-y-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Notifications
        </h1>

        {showPermission && (
          <div className={ROW}>
            <p className="min-w-48 flex-1 text-sm">
              Get an alert for new messages when Streamify is open in another
              tab.
            </p>
            <button className="btn btn-primary btn-sm" onClick={handleEnable}>
              Enable alerts
            </button>
          </div>
        )}

        {unreadChats.length > 0 && (
          <Section
            Icon={MessageSquareIcon}
            title="New Messages"
            count={unreadMessages}
          >
            {unreadChats.map((chat) => (
              <Link
                key={chat.id}
                to={`/chat/${chat.id}`}
                className={`${ROW} hover:bg-base-300`}
              >
                <Avatar src={chat.image} name={chat.name} size="size-12" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{chat.name}</span>
                  <span className="block truncate text-sm opacity-70">
                    {chat.text}
                  </span>
                </span>
                <CountBadge count={chat.count} />
              </Link>
            ))}
          </Section>
        )}

        {incomingRequests.length > 0 && (
          <Section
            Icon={UserCheckIcon}
            title="Friend Requests"
            count={incomingRequests.length}
          >
            {incomingRequests.map(({ _id, sender }) => (
              <div key={_id} className={ROW}>
                <Avatar
                  src={sender.profilePic}
                  name={sender.fullName}
                  size="size-12"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{sender.fullName}</h3>
                  <p className="text-sm opacity-70">
                    {capitialize(sender.nativeLanguage)} →{" "}
                    {capitialize(sender.learningLanguage)}
                  </p>
                </div>
                <button
                  onClick={() => acceptRequestMutation(_id)}
                  className="btn btn-primary btn-sm"
                  disabled={isPending}
                >
                  Accept
                </button>
              </div>
            ))}
          </Section>
        )}

        {acceptedRequests.length > 0 && (
          <Section Icon={BellIcon} title="New Connections">
            {acceptedRequests.map(({ _id, recipient }) => (
              <div key={_id} className={ROW}>
                <Avatar
                  src={recipient.profilePic}
                  name={recipient.fullName}
                  size="size-12"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-semibold">{recipient.fullName}</h3>
                  <p className="text-sm opacity-70">
                    {recipient.fullName} accepted your friend request
                  </p>
                </div>
                <Link
                  to={`/chat/${recipient._id}`}
                  className="btn btn-outline btn-sm"
                >
                  Message
                </Link>
              </div>
            ))}
          </Section>
        )}

        {isLoading && (
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg" />
          </div>
        )}
        {!isLoading && isEmpty && <NoNotificationsFound />}
      </div>
    </div>
  );
};

export default NotificationsPage;
