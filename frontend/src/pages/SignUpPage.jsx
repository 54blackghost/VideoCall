
import { useState } from "react";
import { flushSync } from "react-dom";
import { ShipWheelIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { SignUpButton, useSignUp } from "@clerk/react";
import toast from "react-hot-toast";

import CodeForm from "../components/CodeForm";
import { getErrorMessage } from "../lib/utils";

// Doit correspondre au réglage "Password" du dashboard Clerk
const PASSWORD_MIN_LENGTH = 15;

const SignUpPage = () => {
  const { signUp } = useSignUp();

  const [signupData, setSignupData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [isPending, setIsPending] = useState(false);

  const [needsCode, setNeedsCode] = useState(false);

  // Les méthodes Clerk renvoient { error } au lieu de lever une exception
  const run = async (action) => {
    // flushSync : #clerk-captcha doit être dans la page avant l'appel à Clerk
    flushSync(() => setIsPending(true));

    try {
      await action();
    } catch (error) {
      console.error("Signup error:", error);
      toast.error(getErrorMessage(error, "Impossible de créer le compte."));
    } finally {
      setIsPending(false);
    }
  };

  const orThrow = ({ error }) => {
    if (error) throw error;
  };

  // Active la session ; App.jsx synchronise ensuite MongoDB et redirige
  // vers l'onboarding.
  const finishSignup = async () => {
    orThrow(await signUp.finalize());
    toast.success("Compte créé avec succès !");
  };

  const handleSignup = (e) => {
    e.preventDefault();

    run(async () => {
      const [firstName, ...otherNames] = signupData.fullName.trim().split(/\s+/);

      orThrow(
        await signUp.password({
          emailAddress: signupData.email,
          password: signupData.password,
          firstName,
          lastName: otherNames.join(" ") || undefined,
        })
      );

      if (signUp.status === "complete") {
        await finishSignup();
        return;
      }

      if (signUp.unverifiedFields.includes("email_address")) {
        orThrow(await signUp.verifications.sendEmailCode());
        setNeedsCode(true);
        return;
      }

      console.error("Sign-up incomplete:", signUp.status, signUp.missingFields);
      toast.error("L'inscription nécessite des informations supplémentaires.");
    });
  };

  const handleVerifyCode = (code) =>
    run(async () => {
      orThrow(await signUp.verifications.verifyEmailCode({ code }));

      if (signUp.status !== "complete") {
        throw new Error("La vérification n'a pas abouti.");
      }

      await finishSignup();
    });

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-8"
      data-theme="forest"
    >
      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-3xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">

        {/* ================================================= */}
        {/* LEFT SIDE */}
        {/* ================================================= */}

        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col">

          {/* LOGO */}
          <div className="mb-6 flex items-center justify-start gap-2">

            <ShipWheelIcon className="size-9 text-primary" />

            <span className="text-3xl font-bold font-mono text-primary tracking-wider">
              Streamify
            </span>

          </div>

          {/* TITLE */}
          <div className="mb-6">

            <h2 className="text-xl font-semibold">
              Create an Account
            </h2>

            <p className="text-sm opacity-70">
              Join Streamify and start your language learning adventure.
            </p>

          </div>

          {/* ================================================= */}
          {/* EMAIL / PASSWORD */}
          {/* ================================================= */}

          {needsCode ? (
              <CodeForm
                email={signupData.email}
                isPending={isPending}
                onSubmit={handleVerifyCode}
                onBack={() => setNeedsCode(false)}
              />
            ) : (
            <form onSubmit={handleSignup} className="space-y-4">

            {/* FULL NAME */}
            <div className="form-control w-full">

              <label className="label">
                <span className="label-text">
                  Full Name
                </span>
              </label>

              <input
                type="text"
                placeholder="Ulrich Leblack"
                className="input input-bordered w-full"
                value={signupData.fullName}
                onChange={(e) =>
                  setSignupData({
                    ...signupData,
                    fullName: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* EMAIL */}
            <div className="form-control w-full">

              <label className="label">
                <span className="label-text">
                  Email
                </span>
              </label>

              <input
                type="email"
                placeholder="ulrich@gmail.com"
                className="input input-bordered w-full"
                value={signupData.email}
                onChange={(e) =>
                  setSignupData({
                    ...signupData,
                    email: e.target.value,
                  })
                }
                required
              />

            </div>

            {/* PASSWORD */}
            <div className="form-control w-full">

              <label className="label">
                <span className="label-text">
                  Password
                </span>
              </label>

              <input
                type="password"
                placeholder="********"
                className="input input-bordered w-full"
                value={signupData.password}
                onChange={(e) =>
                  setSignupData({
                    ...signupData,
                    password: e.target.value,
                  })
                }
                minLength={PASSWORD_MIN_LENGTH}
                required
              />

              <p className="text-xs mt-1 opacity-70">
                Password must be at least {PASSWORD_MIN_LENGTH} characters long.
              </p>

            </div>

            {/* TERMS */}
            <div className="form-control">

              <label className="label cursor-pointer justify-start gap-2">

                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  required
                />

                <span className="text-xs leading-tight">
                  I agree to the{" "}

                  <span className="text-primary hover:underline">
                    terms of services
                  </span>{" "}
                  and{" "}

                  <span className="text-primary hover:underline">
                    privacy policy
                  </span>
                </span>

              </label>

            </div>

            {/* Requis par la protection anti-robots de Clerk. Présent uniquement
                pendant l'envoi : la modale Google a son propre #clerk-captcha, et
                Clerk utiliserait celui-ci, caché derrière la modale. */}
            {isPending && <div id="clerk-captcha" />}

            {/* CREATE ACCOUNT */}
            <button
              type="submit"
              className="btn btn-primary w-full"
              disabled={isPending}
            >

              {isPending ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Creating account...
                </>
              ) : (
                "Create Account"
              )}

            </button>

          </form>
            )}

          {/* ================================================= */}
          {/* SEPARATOR */}
          {/* ================================================= */}

          <div className="flex items-center gap-3 my-5">

            <div className="h-px bg-base-content/20 flex-1" />

            <span className="text-sm opacity-60">
              Or
            </span>

            <div className="h-px bg-base-content/20 flex-1" />

          </div>

          {/* ================================================= */}
          {/* GOOGLE */}
          {/* ================================================= */}

          <SignUpButton mode="modal">

            <button
              type="button"
              className="btn btn-outline w-full"
              disabled={isPending}
            >

              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M21.35 12.23c0-.79-.07-1.55-.23-2.23H12v4.22h5.24a4.48 4.48 0 0 1-1.95 2.94v2.45h3.16c1.85-1.7 2.9-4.2 2.9-7.38z"
                />

                <path
                  fill="#34A853"
                  d="M12 21.6c2.65 0 4.87-.88 6.49-2.39l-3.16-2.45c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.06H3.22v2.53A9.8 9.8 0 0 0 12 21.6z"
                />

                <path
                  fill="#FBBC05"
                  d="M6.49 13.64A5.9 5.9 0 0 1 6.18 12c0-.57.1-1.13-.31-1.64V7.83H3.22A9.8 9.8 0 0 0 2.2 12c0 1.58.38 3.08 1.02 4.17l3.27-2.53z"
                />

                <path
                  fill="#EA4335"
                  d="M12 6.3c1.44 0 2.73.5 3.75 1.48l2.81-2.81C16.86 3.39 14.65 2.4 12 2.4a9.8 9.8 0 0 0-8.78 5.43l3.27 2.53C7.27 8.03 9.44 6.3 12 6.3z"
                />
              </svg>

              Continuer avec Google

            </button>

          </SignUpButton>

          {/* LOGIN LINK */}
          <div className="text-center mt-6">

            <p className="text-sm">
              Already have an account?{" "}

              <Link
                to="/login"
                className="text-primary hover:underline"
              >
                Sign in
              </Link>
            </p>

          </div>

        </div>

        {/* ================================================= */}
        {/* RIGHT SIDE */}
        {/* ================================================= */}

        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">

          <div className="max-w-md p-8">

            <div className="relative aspect-square max-w-sm mx-auto">

              <img
                src="/i.png"
                alt="language connection illustration"
                className="w-full h-full object-contain"
              />

            </div>

            <div className="text-center space-y-3 mt-6">

              <h2 className="text-xl font-semibold">
                Connect with Language Partners Worldwide
              </h2>

              <p className="opacity-70">
                Practice conversation, make friends, and improve your
                language skills together.
              </p>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default SignUpPage;

