import { XIcon } from "lucide-react";
import Avatar from "./Avatar";

const MessageToast = ({ user, text, isVisible, onOpen, onClose }) => (
  <div
    role="status"
    className={`flex w-80 max-w-[calc(100vw-2rem)] items-center gap-2 rounded-xl border border-base-300 bg-base-200 p-3 text-base-content shadow-xl transition-opacity ${
      isVisible ? "opacity-100" : "opacity-0"
    }`}
  >
    <button
      type="button"
      onClick={onOpen}
      className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
    >
      <Avatar src={user.image} name={user.name} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{user.name}</span>
        <span className="block truncate text-sm opacity-70">{text}</span>
      </span>
    </button>

    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="btn btn-ghost btn-circle btn-sm"
    >
      <XIcon className="size-4" />
    </button>
  </div>
);

export default MessageToast;
