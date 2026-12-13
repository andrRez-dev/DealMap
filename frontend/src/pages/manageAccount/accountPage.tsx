import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import { ArrowLeft, Lock, LogOut, Mail } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  getFrontendRequestHeaders,
  getApiUrl,
  getRequestHeaders,
  readResponse,
} from "../../components/shared/api/api";

type UserContext = {
  userEmail: string;
};

type MessageResponse = {
  message?: string;
};

export default function AccountPage() {
  const { userEmail } = useOutletContext<UserContext>();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [newEmail, setNewEmail] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const api = import.meta.env.VITE_API_URL;

  function handleLogout() {
    setShowLogoutConfirm(false);
    localStorage.removeItem("client_token");
    navigate("/", { replace: true });
  }

  useEffect(() => {
    if (!showLogoutConfirm) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowLogoutConfirm(false);
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [showLogoutConfirm]);

  async function requestEmailChange(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailMessage("");
    setEmailError("");

    if (!api) {
      setEmailError("API configuration error.");
      return;
    }

    setEmailLoading(true);

    try {
      const response = await fetch(
        getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_CHANGE_EMAIL),
        {
          method: "POST",
          headers: getRequestHeaders(),
          body: JSON.stringify({ new_email: newEmail.trim() }),
        },
      );
      const data = await readResponse<MessageResponse>(
        response,
        "Unable to request an email change",
      );

      setEmailMessage(
        data.message || "Check your new email address for a confirmation link.",
      );
      setNewEmail("");
    } catch (requestError) {
      setEmailError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the server.",
      );
    } finally {
      setEmailLoading(false);
    }
  }

  async function requestPasswordReset() {
    setPasswordMessage("");
    setPasswordError("");

    if (!api) {
      setPasswordError("API configuration error.");
      return;
    }

    if (!userEmail) {
      setPasswordError("Your account email could not be loaded.");
      return;
    }

    setPasswordLoading(true);

    try {
      const query = new URLSearchParams({ email: userEmail });
      const response = await fetch(
        `${getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_RESET_PASSWORD)}?${query.toString()}`,
        {
          headers: getFrontendRequestHeaders(),
        },
      );
      const data = await readResponse<MessageResponse>(
        response,
        "Unable to request a password reset",
      );

      setPasswordMessage(
        data.message || `A reset link has been sent to ${userEmail}.`,
      );
    } catch (requestError) {
      setPasswordError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to connect to the server.",
      );
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <section className="min-h-full w-full min-w-0 px-3 py-4 sm:px-6 sm:py-6 lg:px-10">
      <div className="mx-auto w-full max-w-3xl">
        <Link
          to="/main/home"
          className="inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Back to DealMap
        </Link>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-[#26332a]">
          Account settings
        </h1>
        <p className="mt-1 text-sm text-[#7a857e]">
          Manage your email address and password.
        </p>

        <div className="mt-6 grid gap-4">
          <section className="rounded-2xl border border-[#e5ebe2] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-green-700" />
              <h2 className="text-lg font-semibold text-[#26332a]">
                Change email
              </h2>
            </div>
            <p className="mt-3 text-sm text-[#68766c]">
              Current email:{" "}
              <strong className="text-[#26332a]">{userEmail}</strong>
            </p>
            <p className="mt-1 text-sm text-[#68766c]">
              We’ll send a confirmation link to your new email address.
            </p>

            <form
              onSubmit={requestEmailChange}
              className="mt-4 flex flex-col gap-3 sm:flex-row"
            >
              <input
                type="email"
                autoComplete="email"
                required
                value={newEmail}
                onChange={(event) => setNewEmail(event.target.value)}
                placeholder="New email address"
                className="min-h-12 min-w-0 flex-1 rounded-xl border border-gray-300 bg-gray-50 px-4 text-sm outline-none transition-colors placeholder:text-gray-500 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
              />
              <button
                type="submit"
                disabled={emailLoading}
                className="min-h-12 cursor-pointer rounded-xl bg-green-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {emailLoading ? "Sending..." : "Send confirmation"}
              </button>
            </form>

            {emailMessage && (
              <p role="status" className="mt-3 text-sm text-green-800">
                {emailMessage}
              </p>
            )}
            {emailError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {emailError}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#e5ebe2] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-green-700" />
              <h2 className="text-lg font-semibold text-[#26332a]">
                Change password
              </h2>
            </div>
            <p className="mt-3 text-sm text-[#68766c]">
              We’ll send a password reset link to{" "}
              {userEmail || "your account email"}.
            </p>
            <button
              type="button"
              onClick={() => void requestPasswordReset()}
              disabled={passwordLoading}
              className="mt-4 min-h-12 cursor-pointer rounded-xl border border-green-700 px-5 text-sm font-semibold text-green-800 transition-colors hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordLoading ? "Sending..." : "Send password reset link"}
            </button>

            {passwordMessage && (
              <p role="status" className="mt-3 text-sm text-green-800">
                {passwordMessage}
              </p>
            )}
            {passwordError && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {passwordError}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <LogOut className="h-5 w-5 text-red-700" />
              <h2 className="text-lg font-semibold text-[#26332a]">Sign out</h2>
            </div>
            <p className="mt-2 text-sm text-[#68766c]">
              Sign out of your DealMap account on this device.
            </p>
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="mt-4 ml-auto block min-h-12 cursor-pointer rounded-xl bg-red-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
            >
              Log out
            </button>
          </section>
        </div>
      </div>

      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setShowLogoutConfirm(false)}
            className="fixed inset-0 z-9999 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="logout-title"
              aria-describedby="logout-description"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-gray-200 bg-white p-6 text-center shadow-2xl sm:p-8"
            >
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-[#edf4eb] text-green-700">
                <LogOut className="h-7 w-7" />
              </div>

              <h2
                id="logout-title"
                className="text-xl font-bold text-[#26332a]"
              >
                Log out?
              </h2>

              <p
                id="logout-description"
                className="mt-2 text-sm leading-relaxed text-gray-500"
              >
                Are you sure you want to log out of your DealMap account?
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setShowLogoutConfirm(false)}
                  className="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="cursor-pointer rounded-xl bg-green-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800"
                >
                  Log out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
