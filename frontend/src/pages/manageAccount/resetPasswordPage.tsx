import { useState, type SubmitEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import {
  getFrontendRequestHeaders,
  getApiUrl,
  readResponse,
} from "../../components/shared/api/api";

type MessageResponse = {
  message?: string;
};

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const api = import.meta.env.VITE_API_URL;
  const hasResetDetails = Boolean(token && email);

  async function resetPassword(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!hasResetDetails) {
      setError("This password reset link is incomplete.");
      return;
    }

    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }

    if (!api) {
      setError("API configuration error.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_RESET_PASSWORD),
        {
          method: "POST",
          headers: getFrontendRequestHeaders(),
          body: JSON.stringify({
            token,
            email,
            password,
            password_confirmation: passwordConfirmation,
          }),
        },
      );

      const data = await readResponse<MessageResponse>(
        response,
        "Unable to reset your password",
      );

      setMessage(data.message || "Your password has been reset successfully.");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the server.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#e9eee8] p-4 text-gray-900">
      <section className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-xl sm:p-9">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Back to sign in
        </Link>

        <h1 className="mt-7 text-2xl font-bold tracking-tight">
          Choose a new password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Enter a new password for {email || "your account"}.
        </p>

        {!hasResetDetails && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            This password reset link is incomplete. Request a new one from the
            sign-in page.
          </p>
        )}

        {hasResetDetails && !message && (
          <form onSubmit={resetPassword} className="mt-6 flex flex-col gap-4">
            <div>
              <label htmlFor="new-password" className="text-sm font-medium">
                New password
              </label>
              <div className="relative mt-2">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="text-sm font-medium"
              >
                Confirm new password
              </label>
              <div className="relative mt-2">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  id="confirm-new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                  value={passwordConfirmation}
                  onChange={(event) =>
                    setPasswordConfirmation(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update password"}
              <ArrowRight size={18} />
            </button>
          </form>
        )}

        {message && (
          <div className="mt-6">
            <p role="status" className="text-sm text-green-800">
              {message}
            </p>
            <Link
              to="/login"
              className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
            >
              Sign in
            </Link>
          </div>
        )}

        {!hasResetDetails && (
          <Link
            to="/forgot-password"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-green-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
          >
            Request a new link
          </Link>
        )}
      </section>
    </main>
  );
}
