import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Channel,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react";
import toast from "react-hot-toast";
import { MessageSquareIcon } from "lucide-react";

import ChatLoader from "../components/ChatLoader";
import ConversationHeader from "../components/ConversationHeader";
import ConversationList from "../components/ConversationList";
import { useChatConnection } from "../context/chat";

const EmptyConversation = () => (
  <div className="flex h-full flex-col items-center justify-center p-6 text-center">
    <p className="text-lg font-semibold">Say hello 👋</p>
    <p className="mt-1 text-sm opacity-70">
      This is the start of your conversation.
    </p>
  </div>
);

const ChatError = () => (
  <div className="flex h-full items-center justify-center p-4 text-center">
    <p className="opacity-70">
      Could not connect to chat. Please refresh or try again later.
    </p>
  </div>
);

const Conversation = ({ client, targetUserId }) => {
  const [channel, setChannel] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // ids triés : les deux personnes obtiennent le même salon
    const members = [client.userID, targetUserId].sort();
    const newChannel = client.channel("messaging", members.join("-"), {
      members,
    });

    newChannel.watch({ presence: true }).then(
      () => {
        if (!cancelled) setChannel(newChannel);
      },
      (error) => {
        if (cancelled) return;
        console.error("Error opening conversation", error);
        setHasFailed(true);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [client, targetUserId]);

  const handleVideoCall = async () => {
    const callUrl = `${window.location.origin}/call/${channel.id}`;

    try {
      await channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`,
      });
      toast.success("Video call link sent successfully!");
    } catch (error) {
      console.error("Error sending call link", error);
      toast.error("Could not send the video call link.");
    }
  };

  if (hasFailed) return <ChatError />;
  if (!channel) return <ChatLoader />;

  return (
    <Channel channel={channel} EmptyStateIndicator={EmptyConversation}>
      <Window>
        <ConversationHeader onVideoCall={handleVideoCall} />
        <MessageList />
        <MessageInput focus />
      </Window>
      <Thread />
    </Channel>
  );
};

const ChatPage = () => {
  const { id: targetUserId } = useParams();
  const { client, hasFailed } = useChatConnection();

  // Hauteur : écran moins la barre du haut, et celle du bas sur la liste mobile
  const height = targetUserId
    ? "h-[calc(100dvh-4rem)]"
    : "h-[calc(100dvh-8rem)] lg:h-[calc(100dvh-4rem)]";

  if (hasFailed || !client) {
    return (
      <div className={height}>{hasFailed ? <ChatError /> : <ChatLoader />}</div>
    );
  }

  return (
    <Chat client={client} theme="str-chat__theme-streamify">
      <div className={`flex ${height}`}>
        {/* Mobile : la liste OU la conversation. À partir de md : les deux. */}
        <section
          aria-label="Conversations"
          className={`w-full flex-col border-r border-base-300 bg-base-200 md:flex md:w-80 md:shrink-0 ${
            targetUserId ? "hidden" : "flex"
          }`}
        >
          <h2 className="flex h-16 shrink-0 items-center border-b border-base-300 px-4 text-xl font-bold">
            Messages
          </h2>
          <div className="min-h-0 flex-1">
            <ConversationList userId={client.userID} />
          </div>
        </section>

        <section
          aria-label="Conversation"
          className={`min-w-0 flex-1 md:block ${targetUserId ? "" : "hidden"}`}
        >
          {targetUserId ? (
            <Conversation
              key={targetUserId}
              client={client}
              targetUserId={targetUserId}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center opacity-70">
              <MessageSquareIcon className="size-12" />
              <p>Select a conversation to start chatting.</p>
            </div>
          )}
        </section>
      </div>
    </Chat>
  );
};

export default ChatPage;
