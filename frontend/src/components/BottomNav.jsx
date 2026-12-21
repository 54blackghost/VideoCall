import { Link } from "react-router-dom";
import useNavItems from "../hooks/useNavItems";
import CountBadge from "./CountBadge";

const BottomNav = () => {
  const items = useNavItems();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 border-t border-base-300 bg-base-200 lg:hidden"
    >
      {items.map(({ to, label, Icon, badge, isActive }) => (
        <Link
          key={to}
          to={to}
          aria-current={isActive ? "page" : undefined}
          className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${
            isActive ? "text-primary" : "opacity-70"
          }`}
        >
          <span className="relative">
            <Icon className="size-5" />
            <CountBadge count={badge} className="absolute -right-3 -top-2" />
          </span>
          {label}
        </Link>
      ))}
    </nav>
  );
};

export default BottomNav;
