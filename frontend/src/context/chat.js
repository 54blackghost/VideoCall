import { createContext, useContext } from "react";

// { client, hasFailed, unreadChats: [{ id, name, image, count, text }] }
export const ChatConnectionContext = createContext({
  client: null,
  hasFailed: false,
  unreadChats: [],
});

export const useChatConnection = () => useContext(ChatConnectionContext);
