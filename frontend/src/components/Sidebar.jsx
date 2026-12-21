import { Link } from "react-router-dom";
import { ShipWheelIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import useNavItems from "../hooks/useNavItems";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";

const Sidebar = () => {
  const { authUser } = useAuthUser();
  const items = useNavItems();

  return (
    <aside className="w-64 shrink-0 bg-base-200 border-r border-base-300 hidden lg:flex flex-col h-screen sticky top-0">
      <div className="h-16 px-5 flex items-center border-b border-base-300">
        <Link to="/" className="flex items-center gap-2.5">
          <ShipWheelIcon className="size-9 text-primary" />
          <span className="text-3xl font-bold font-mono text-primary tracking-wider">
            Streamify
          </span>
        </Link>
      </div>

      <nav aria-label="Main" className="flex-1 p-4 space-y-1">
        {items.map(({ to, label, Icon, badge, isActive }) => (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className={`btn btn-ghost justify-start w-full gap-3 px-3 ${
              isActive ? "btn-active" : ""
            }`}
          >
            <Icon className="size-5 opacity-70" />
            <span>{label}</span>
            <CountBadge count={badge} className="ml-auto" />
          </Link>
        ))}
      </nav>

      {/* USER PROFILE SECTION*/}
      <div className="p-4 border-t border-base-300 flex items-center gap-3">
        <Avatar src={authUser?.profilePic} name={authUser?.fullName} />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{authUser?.fullName}</p>
          <p className="text-xs text-success flex items-center gap-1">
            <span className="size-2 rounded-full bg-success inline-block" />
            Online
          </p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
