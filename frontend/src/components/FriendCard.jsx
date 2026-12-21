import { Link } from "react-router-dom";
import { MessageSquareIcon } from "lucide-react";
import UserCard from "./UserCard";

const FriendCard = ({ friend }) => (
  <UserCard user={friend}>
    <Link to={`/chat/${friend._id}`} className="btn btn-outline w-full">
      <MessageSquareIcon className="size-4" />
      Message
    </Link>
  </UserCard>
);

export default FriendCard;
