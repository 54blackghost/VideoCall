import { Link } from "react-router-dom";
import { useClerk } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { BellIcon, LogOutIcon, ShipWheelIcon } from "lucide-react";
import useAuthUser from "../hooks/useAuthUser";
import useNotifications from "../hooks/useNotifications";
import Avatar from "./Avatar";
import CountBadge from "./CountBadge";
import ThemeSelector from "./ThemeSelector";

const Navbar = () => {
  const { authUser } = useAuthUser();
  const { total } = useNotifications();
  const queryClient = useQueryClient();
  const { signOut } = useClerk();

  const handleLogout = async () => {
    try {
      await signOut();
      // ne pas montrer les données de ce compte au prochain utilisateur
      queryClient.clear();
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Could not log out. Please try again.");
    }
  };

  return (
    <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 shrink-0 flex items-center px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto flex items-center">
        {/* La sidebar porte déjà le logo sur grand écran */}
        <Link
          to="/"
          aria-label="Streamify"
          className="lg:hidden flex items-center gap-2.5"
        >
          <ShipWheelIcon className="size-9 text-primary" />
          <span className="hidden sm:inline text-3xl font-bold font-mono text-primary tracking-wider">
            Streamify
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-4 ml-auto">
          <Link
            to="/notifications"
            aria-label={`Notifications (${total})`}
            className="btn btn-ghost btn-circle relative"
          >
            <BellIcon className="h-6 w-6 opacity-70" />
            <CountBadge count={total} className="absolute right-0 top-0" />
          </Link>

          <ThemeSelector />

          <Avatar
            src={authUser?.profilePic}
            name={authUser?.fullName}
            size="size-9"
          />

          <button
            onClick={handleLogout}
            aria-label="Log out"
            className="btn btn-ghost btn-circle"
          >
            <LogOutIcon className="h-6 w-6 opacity-70" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
