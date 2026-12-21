import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import useAuthUser from '../hooks/useAuthUser';
import useStreamToken from '../hooks/useStreamToken';

import {
  CallingState,
  StreamCall,
  StreamVideo,
  StreamVideoClient,
  useCallStateHooks,
  StreamTheme,
  CallControls,
  SpeakerLayout,
} from '@stream-io/video-react-sdk';

import '@stream-io/video-react-sdk/dist/css/styles.css';
import toast from 'react-hot-toast';
import PageLoader from '../components/PageLoader';


const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;

const CallPage = () => {
  const {id:callId} = useParams();

  const [session, setSession] = useState(null); // { client, call }
  const [hasFailed, setHasFailed] = useState(false);

  const {authUser} = useAuthUser();
  const {token, isError: tokenFailed} = useStreamToken(authUser?._id);

  const userId = authUser?._id;
  const userName = authUser?.fullName;
  const userImage = authUser?.profilePic;

  useEffect(() => {
    if (!token || !userId || !callId) return;

    let cancelled = false;
    setHasFailed(false);

    const client = new StreamVideoClient({
      apiKey: STREAM_API_KEY,
      user: { id: userId, name: userName, image: userImage },
      token,
    });
    const call = client.call('default', callId);

    const joining = call.join({create:true}).then(
      () => {
        if (!cancelled) setSession({ client, call });
      },
      (error) => {
        if (cancelled) return;
        console.error('Error joining call', error);
        toast.error('Could not join the call. Please try again.');
        setHasFailed(true);
      }
    );

    // Coupe la caméra, le micro et la connexion en quittant la page
    return () => {
      cancelled = true;
      setSession(null);
      joining
        .then(() => {
          if (call.state.callingState !== CallingState.LEFT) return call.leave();
        })
        .catch((error) => console.error('Error leaving call', error))
        .then(() => client.disconnectUser())
        .catch((error) => console.error('Error disconnecting video client', error));
    };
  }, [token, userId, userName, userImage, callId]);

  if (hasFailed || tokenFailed) {
    return (
      <div className="h-screen flex items-center justify-center">
        <p className="text-gray-500">Could not initialize call. Please refresh or try again later.</p>
      </div>
    );
  }

  if (!session) return <PageLoader/>;

  return (
    <div className="h-screen flex flex-col items-center justify-center">
      <div className="relative">
        <StreamVideo client={session.client}>
          <StreamCall call={session.call}>
            <CallContent/>
          </StreamCall>
        </StreamVideo>
      </div>
    </div>
  )
};



const CallContent = () => {
  const {useCallCallingState} = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  const hasLeft = callingState === CallingState.LEFT;

  useEffect(() => {
    if (hasLeft) navigate('/');
  }, [hasLeft, navigate]);

  if (hasLeft) return null;

  return(
    <StreamTheme>
      <SpeakerLayout/>
      <CallControls/>
    </StreamTheme>
  );
};

export default CallPage;
