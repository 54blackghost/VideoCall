import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ChannelList } from "stream-chat-react";
import { useChatConnection } from "../context/chat";
import { getMessagePreview, getOtherMember } from "../lib/chat";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";

const formatDate = (date) => {
  if (!date) return "";
  const isToday = date.toDateString() === new Date().toDateString();

  return isToday
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { day: "numeric", month: "short" });
};

const ConversationPreview = ({ channel, unread, lastMessage }) => {
  const { id: openUserId } = useParams();
  const { client } = useChatConnection();
  const other = getOtherMember(channel, client?.userID);

  if (!other) return null;

  const isOpen = other.id === openUserId;

  return (
    <Link
      to={`/chat/${other.id}`}
      aria-current={isOpen ? "page" : undefined}
      className={`flex items-center gap-3 px-4 py-3 hover:bg-base-300 ${
        isOpen ? "bg-base-300" : ""
      }`}
    >
      <Avatar
        src={other.image}
        name={other.name}
        size="size-12"
        online={other.online}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="flex-1 truncate font-semibold">{other.name}</span>
          <span className="text-xs opacity-60">
            {formatDate(lastMessage?.created_at)}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span
            className={`flex-1 truncate text-sm ${
              unread ? "font-semibold" : "opacity-70"
            }`}
          >
            {lastMessage?.user?.id === client?.userID && "You: "}
            {getMessagePreview(lastMessage)}
          </span>
          <CountBadge count={unread} />
        </span>
      </span>
    </Link>
  );
};

const EmptyList = () => (
  <div className="p-6 text-center">
    <p className="font-semibold">No conversations yet</p>
    <p className="mt-1 text-sm opacity-70">Pick a friend and say hello.</p>
    <Link to="/friends" className="btn btn-primary btn-sm mt-4">
      See my friends
    </Link>
  </div>
);

const SORT = { last_message_at: -1 };
const OPTIONS = { state: true, presence: true, limit: 30 };

const ConversationList = ({ userId }) => {
  const filters = useMemo(
    () => ({ type: "messaging", members: { $in: [userId] } }),
    [userId]
  );

  return (
    <ChannelList
      filters={filters}
      sort={SORT}
      options={OPTIONS}
      setActiveChannelOnMount={false}
      Preview={ConversationPreview}
      EmptyStateIndicator={EmptyList}
    />
  );
};

export default ConversationList;
