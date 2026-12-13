import GoogleIcon from "@mui/icons-material/Google";
import LoginImg from "../components/images/loginImg.png";
import { Link, useNavigate } from "react-router-dom";
import { useState, type SubmitEvent } from "react";
import { ArrowLeft, Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { getApiUrl } from "../components/shared/api/api";

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  const api = import.meta.env.VITE_API_URL;
  const token = import.meta.env.VITE_FRONTEND_TOKEN;

  async function login(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!api || !token) {
      toast.error("API configuration error.");
      return;
    }

    const form = new FormData(event.currentTarget);
    const body = {
      login: form.get("login"),
      password: form.get("password"),
    };

    setLoading(true);

    try {
      const response = await fetch(
        getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_VERIFY),
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
            "Content-type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Unable to sign in.");
        return;
      }

      localStorage.setItem("client_token", data.client_token);
      toast.success("Successfully signed in!");
      navigate("/main");
    } catch {
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[#e9eee8] px-4 py-3 text-gray-900 sm:px-8">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-240 items-center justify-start md:translate-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-green-700"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </header>

      {/* Main content */}
      <main className="flex flex-1 items-center justify-center py-3">
        {/* Auth card */}
        <div className="grid w-full max-w-240overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-xl md:grid-cols-2">
          {/* Login form */}
          <div className="flex flex-col justify-center px-6 py-5 sm:px-10 lg:px-12">
            <p className="text-xs font-semibold tracking-widest text-green-700">
              WELCOME BACK
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight">
              Good to see you.
            </h1>

            <p className="mt-2 text-sm text-gray-600">
              Login to your DealMap account
            </p>

            <form onSubmit={login} className="mt-4 flex flex-col gap-3">
              {/* Email */}
              <div>
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>

                <div className="relative mt-2">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type="email"
                    id="email"
                    name="login"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="password" className="text-sm font-medium">
                    Password
                  </label>

                  <Link
                    to="/forgot-password"
                    className="text-xs text-green-700 hover:text-green-800 hover:underline"
                  >
                    Forgot your password?
                  </Link>
                </div>

                <div className="relative mt-2">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-gray-300 bg-gray-50 py-3 pl-11 pr-12 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 focus:border-green-600 focus:ring-2 focus:ring-green-600/20"
                  />

                  <button
                    type="button"
                    title={showPassword ? "Hide password" : "Show password"}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-gray-500 transition-colors hover:bg-green-50 hover:text-green-700"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="mt-1 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-3 font-semibold text-white transition-colors hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
                <ArrowRight size={18} />
              </button>
            </form>

            {/* Divider */}
            <div className="my-3 flex items-center gap-4">
              <div className="h-px flex-1 bg-gray-200" />
              <span className="text-xs text-gray-500">or</span>
              <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Google login placeholder */}
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-500 disabled:cursor-not-allowed"
            >
              <GoogleIcon fontSize="small" />
              Continue with Google
            </button>

            {/* Register link */}
            <p className="mt-4 text-center text-sm text-gray-600">
              New here?{" "}
              <Link
                to="/register"
                className="font-semibold text-green-700 hover:text-green-800"
              >
                Sign up
              </Link>
            </p>
          </div>

          {/* Image */}
          <div className="relative hidden min-w-0 overflow-hidden md:block">
            <img
              src={LoginImg}
              alt="DealMap login illustration"
              className="absolute inset-0 h-full w-full object-contain p-6"
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-1 text-center text-xs text-gray-500">
        DealMap — Local deals in one place.
      </footer>
    </div>
  );
}
