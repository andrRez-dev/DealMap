import { useState, type SubmitEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Mail } from "lucide-react";
import {
  getFrontendRequestHeaders,
  getApiUrl,
  readResponse,
} from "../../components/shared/api/api";

type MessageResponse = {
  message?: string;
};

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const api = import.meta.env.VITE_API_URL;

  async function requestResetLink(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!api) {
      setError("API configuration error.");
      return;
    }

    setLoading(true);

    try {
      const query = new URLSearchParams({ email: email.trim() });
      const response = await fetch(
        `${getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_RESET_PASSWORD)}?${query.toString()}`,
        {
          headers: getFrontendRequestHeaders(),
        },
      );

      await readResponse<MessageResponse>(
        response,
        "Unable to request a password reset",
      );

      setMessage(
        "If an account exists for this email, a password reset link has been sent.",
      );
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
          Reset your password
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          Enter your email address and we’ll send you a link to choose a new
          password.
        </p>

        <form onSubmit={requestResetLink} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="reset-email" className="text-sm font-medium">
              Email address
            </label>
            <div className="relative mt-2">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition-colors placeholder:text-gray-500 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
              />
            </div>
          </div>

          {message && (
            <p role="status" className="text-sm text-green-800">
              {message}
            </p>
          )}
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
            {loading ? "Sending..." : "Send reset link"}
            <ArrowRight size={18} />
          </button>
        </form>
      </section>
    </main>
  );
}
