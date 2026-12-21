import { useClerk } from "@clerk/react";
import { getErrorMessage } from "../lib/utils";

const AuthErrorScreen = ({ error, onRetry }) => {
  const { signOut } = useClerk();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4 text-center">
      <h1 className="text-xl font-semibold">We could not load your account</h1>
      <p className="opacity-70">
        {getErrorMessage(error, "Please try again in a moment.")}
      </p>
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={() => onRetry()}>
          Try again
        </button>
        <button className="btn btn-outline" onClick={() => signOut()}>
          Sign out
        </button>
      </div>
    </div>
  );
};

export default AuthErrorScreen;
