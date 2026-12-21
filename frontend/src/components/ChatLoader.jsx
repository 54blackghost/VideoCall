import { LoaderIcon } from "lucide-react";

const ChatLoader = () => (
  <div className="h-full flex flex-col items-center justify-center p-4">
    <LoaderIcon className="animate-spin size-10 text-primary" />
    <p className="mt-4 text-center opacity-70">Connecting to chat...</p>
  </div>
);

export default ChatLoader;
