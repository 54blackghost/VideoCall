import { useState } from "react";

// Saisie du code envoyé par email par Clerk
const CodeForm = ({ email, isPending, onSubmit, onBack }) => {
  const [code, setCode] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(code.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm">
        Enter the verification code sent to <strong>{email}</strong>.
      </p>

      <input
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label="Verification code"
        placeholder="123456"
        className="input input-bordered w-full"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
        autoFocus
      />

      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={isPending}
      >
        {isPending ? (
          <span className="loading loading-spinner loading-sm" />
        ) : (
          "Verify"
        )}
      </button>

      <button
        type="button"
        className="btn btn-ghost btn-sm w-full"
        onClick={onBack}
      >
        Back
      </button>
    </form>
  );
};

export default CodeForm;
