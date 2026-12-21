export const getOtherMember = (channel, userId) =>
  Object.values(channel.state.members).find(
    (member) => member.user && member.user.id !== userId
  )?.user;

export const getMessagePreview = (message) => {
  if (!message) return "No messages yet";
  if (message.type === "deleted") return "Message deleted";
  return message.text || "📎 Attachment";
};
