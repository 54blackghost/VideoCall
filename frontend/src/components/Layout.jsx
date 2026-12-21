import { useMatch } from "react-router-dom";
import BottomNav from "./BottomNav";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";

const Layout = ({ children }) => {
  // Dans une conversation, la barre du bas gênerait la saisie sur mobile
  const isConversation = Boolean(useMatch("/chat/:id"));

  return (
    <div className="flex min-h-dvh">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar />
        <main className={`flex-1 ${isConversation ? "" : "pb-16 lg:pb-0"}`}>
          {children}
        </main>
      </div>

      {!isConversation && <BottomNav />}
    </div>
  );
};

export default Layout;
