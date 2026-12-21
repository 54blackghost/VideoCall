import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import useAuthUser from '../hooks/useAuthUser';
import useStreamToken from '../hooks/useStreamToken';

import {
  Channel,
  Chat,
  ChannelHeader,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from 'stream-chat-react';
import { StreamChat } from 'stream-chat';
import toast from 'react-hot-toast';

import ChatLoader from '../components/ChatLoader';
import CallButton from '../components/CallButton';



const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;


const ChatPage = () => {
  const {id:targetUserId} = useParams();

  const [session, setSession] = useState(null); // { client, channel }
  const [hasFailed, setHasFailed] = useState(false);

  const {authUser} = useAuthUser();
  const {token, isError: tokenFailed} = useStreamToken(authUser?._id);

  const userId = authUser?._id;
  const userName = authUser?.fullName;
  const userImage = authUser?.profilePic;

  useEffect(() => {
    if (!token || !userId || !targetUserId) return;

    let cancelled = false;
    setHasFailed(false);

    const client = new StreamChat(STREAM_API_KEY);

    const initChat = async () => {
      try {
        await client.connectUser({ id: userId, name: userName, image: userImage }, token);
        if (cancelled) return;

        // ids triés : les deux personnes obtiennent le même salon
        const channelId = [userId, targetUserId].sort().join('-');
        const channel = client.channel('messaging', channelId, {
          members: [userId, targetUserId],
        });

        await channel.watch();
        if (!cancelled) setSession({ client, channel });
      } catch (error) {
        if (cancelled) return;
        console.error('Error initializing stream chat', error);
        toast.error('Could not connect to chat. Please try again.');
        setHasFailed(true);
      }
    };

    const connecting = initChat();

    return () => {
      cancelled = true;
      setSession(null);
      connecting
        .then(() => client.disconnectUser())
        .catch((error) => console.error('Error disconnecting chat', error));
    };
  }, [token, userId, userName, userImage, targetUserId]);



  const handleVideoCall = async () => {
    const callUrl = `${window.location.origin}/call/${session.channel.id}`;

    try {
      await session.channel.sendMessage({
        text: `I've started a video call. Join me here: ${callUrl}`,
      });
      toast.success('Video call link sent successfully!');
    } catch (error) {
      console.error('Error sending call link', error);
      toast.error('Could not send the video call link.');
    }
  }



  if (hasFailed || tokenFailed) {
    return (
      <div className="h-[93vh] flex items-center justify-center p-4 text-center">
        <p className="opacity-70">Could not connect to chat. Please refresh or try again later.</p>
      </div>
    );
  }

  if (!session) return <ChatLoader/>;

  return (
    <div className="h-[93vh]">
       <Chat client={session.client}>
        <Channel channel={session.channel}>
          <div className="w-full relative">
            <CallButton handleVideoCall={handleVideoCall} />
            <Window>
              <ChannelHeader/>
                <MessageList/>
                <MessageInput focus/>
            </Window>
          </div>
          <Thread/>
        </Channel>
       </Chat>
    </div>
  )
};

export default ChatPage;
