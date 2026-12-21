import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon, VideoIcon } from "lucide-react";
import { useChannelStateContext, useChatContext } from "stream-chat-react";
import { getOtherMember } from "../lib/chat";
import Avatar from "./Avatar";

const ConversationHeader = ({ onVideoCall }) => {
  const { client } = useChatContext();
  const { channel } = useChannelStateContext();
  const other = getOtherMember(channel, client.userID);

  const [isOnline, setIsOnline] = useState(Boolean(other?.online));

  useEffect(() => {
    const { unsubscribe } = client.on("user.presence.changed", ({ user }) => {
      if (user?.id === other?.id) setIsOnline(Boolean(user.online));
    });
    return unsubscribe;
  }, [client, other?.id]);

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-base-300 bg-base-200 px-3 sm:px-4">
      <Link
        to="/chat"
        aria-label="Back to conversations"
        className="btn btn-ghost btn-circle btn-sm md:hidden"
      >
        <ArrowLeftIcon className="size-5" />
      </Link>

      <Avatar src={other?.image} name={other?.name} online={isOnline} />

      <div className="min-w-0 flex-1">
        <h1 className="truncate font-semibold">{other?.name}</h1>
        <p className={`text-xs ${isOnline ? "text-success" : "opacity-60"}`}>
          {isOnline ? "Online" : "Offline"}
        </p>
      </div>

      <button
        type="button"
        onClick={onVideoCall}
        aria-label="Start a video call"
        className="btn btn-success btn-sm"
      >
        <VideoIcon className="size-5" />
        <span className="hidden sm:inline">Video call</span>
      </button>
    </header>
  );
};

export default ConversationHeader;
