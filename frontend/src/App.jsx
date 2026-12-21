
import { Routes, Route, Navigate } from "react-router-dom";

import HomePage from "./pages/HomePage";
import SignUpPage from "./pages/SignUpPage";
import LoginPage from "./pages/LoginPage";
import FriendsPage from "./pages/FriendsPage";
import NotificationsPage from "./pages/NotificationsPage";
import CallPage from "./pages/CallPage";
import ChatPage from "./pages/ChatPage";
import OnboardingPage from "./pages/OnboardingPage";

import { Toaster } from "react-hot-toast";

import PageLoader from "./components/PageLoader.jsx";
import AuthErrorScreen from "./components/AuthErrorScreen.jsx";
import ChatProvider from "./components/ChatProvider.jsx";
import Layout from "./components/Layout.jsx";
import useAuthUser from "./hooks/useAuthUser.js";
import useThemeStore from "./store/useThemeStore.js";

const App = () => {
  const {
    isLoading,
    authUser,
    isSignedIn,
    authError,
    refetchAuthUser,
  } = useAuthUser();

  const { theme } = useThemeStore();

  // =====================================================
  // LOADING
  // =====================================================

  if (isLoading) {
    return <PageLoader />;
  }

  // =====================================================
  // CLERK NON CONNECTÉ
  // =====================================================

  if (!isSignedIn) {
    return (
      <div
        className="min-h-screen"
        data-theme={theme}
      >
        <Routes>

          <Route
            path="/login"
            element={<LoginPage />}
          />

          <Route
            path="/signup"
            element={<SignUpPage />}
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/login"
                replace
              />
            }
          />

        </Routes>

        <Toaster />
      </div>
    );
  }

  // =====================================================
  // CLERK CONNECTÉ MAIS MONGO NON SYNCHRONISÉ
  // =====================================================

  if (!authUser) {
    return (
      <div data-theme={theme}>
        <AuthErrorScreen error={authError} onRetry={refetchAuthUser} />
      </div>
    );
  }

  // =====================================================
  // UTILISATEUR CONNECTÉ
  // =====================================================

  const isOnboarded = Boolean(authUser.isOnboarded);

  const routes = (
      <Routes>

        {/* ================= HOME ================= */}

        <Route
          path="/"
          element={
            isOnboarded ? (
              <Layout>
                <HomePage />
              </Layout>
            ) : (
              <Navigate
                to="/onboarding"
                replace
              />
            )
          }
        />

        {/* ================= FRIENDS ================= */}

        <Route
          path="/friends"
          element={
            isOnboarded ? (
              <Layout>
                <FriendsPage />
              </Layout>
            ) : (
              <Navigate
                to="/onboarding"
                replace
              />
            )
          }
        />

        {/* ================= LOGIN ================= */}

        <Route
          path="/login"
          element={
            <Navigate
              to={isOnboarded ? "/" : "/onboarding"}
              replace
            />
          }
        />

        {/* ================= SIGNUP ================= */}

        <Route
          path="/signup"
          element={
            <Navigate
              to={isOnboarded ? "/" : "/onboarding"}
              replace
            />
          }
        />

        {/* ================= ONBOARDING ================= */}

        <Route
          path="/onboarding"
          element={
            !isOnboarded ? (
              <OnboardingPage />
            ) : (
              <Navigate
                to="/"
                replace
              />
            )
          }
        />

        {/* ================= NOTIFICATIONS ================= */}

        <Route
          path="/notifications"
          element={
            isOnboarded ? (
              <Layout>
                <NotificationsPage />
              </Layout>
            ) : (
              <Navigate
                to="/onboarding"
                replace
              />
            )
          }
        />

        {/* ================= CALL ================= */}

        <Route
          path="/call/:id"
          element={
            isOnboarded ? (
              <CallPage />
            ) : (
              <Navigate
                to="/onboarding"
                replace
              />
            )
          }
        />

        {/* ================= CHAT ================= */}

        <Route
          path="/chat/:id?"
          element={
            isOnboarded ? (
              <Layout>
                <ChatPage />
              </Layout>
            ) : (
              <Navigate
                to="/onboarding"
                replace
              />
            )
          }
        />

        {/* ================= FALLBACK ================= */}

        <Route
          path="*"
          element={
            <Navigate
              to={
                isOnboarded
                  ? "/"
                  : "/onboarding"
              }
              replace
            />
          }
        />

      </Routes>
  );

  return (
    <div
      className="min-h-screen"
      data-theme={theme}
    >
      {isOnboarded ? <ChatProvider>{routes}</ChatProvider> : routes}

      <Toaster />

    </div>
  );
};

export default App;
