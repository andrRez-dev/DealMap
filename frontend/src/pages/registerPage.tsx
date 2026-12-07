import { useState, type SubmitEvent } from "react";
import RegisterImg from "../components/images/registerImg.png";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function Register() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const api = import.meta.env.VITE_API_URL;
  const token = import.meta.env.VITE_FRONTEND_TOKEN;

  async function register(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!api || !token) {
      setError("error with the api url or token");
      return;
    }

    const form = new FormData(event.currentTarget);
    const body = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
    };

    setLoading(true);

    try {
      const response = await fetch(`${api}/api/user`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "Content-type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Error with registration");
        return;
      }

      localStorage.setItem("client_token", data.client_token);
      navigate("/main");
    } catch {
      setError("Did not succeed to connect with the server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh w-full min-w-0 flex-col bg-green-950 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
      {/* Back to Home */}
      <Link
        to="/"
        className="inline-flex min-h-10 shrink-0 self-start items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-green-900 shadow-md transition-colors hover:bg-green-100 sm:px-4 sm:text-sm"
  >
      <ArrowLeft
        aria-hidden="true"
        className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
    />
    Back to Home
  </Link>

  {/* Auth card wrapper */}
  <div className="flex w-full min-w-0 flex-1 items-center justify-center py-4 sm:py-6">
      <div className="mx-auto flex w-full min-w-0 max-w-[880px] overflow-hidden rounded-xl shadow-2xl">
        {/* image */}
        <div className="relative hidden min-w-0 md:block md:w-1/2">
          <img
            src={RegisterImg}
            alt="background image for auth page"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        {/* form */}
        <div className="flex w-full min-w-0 flex-col items-center border border-white bg-gray-900 px-4 py-6 text-white sm:px-6 md:w-1/2 lg:px-8">
          <h1 className="text-center text-xl font-semibold sm:text-2xl">Create an account</h1>
          <p className="mt-2 text-center text-sm text-gray-300 sm:text-base">
            Enter your information below
          </p>

          <form className="mt-5 flex w-full min-w-0 max-w-[320px] flex-col" onSubmit={register}>
            <label htmlFor="fullname">Full Name</label>
            <input
              type="text"
              id="fullname"
              name="name"
              placeholder="Name Surname"
              className="mt-1 w-full min-w-0 rounded-md border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
              required
            />

            <label htmlFor="email" className="mt-3">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="username@example.com"
              className="mt-1 w-full min-w-0 rounded-md border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
              required
            />

            <label htmlFor="password" className="mt-3">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="**********"
              className="mt-1 w-full min-w-0 rounded-md border border-gray-300 px-3 py-2.5 text-base outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/30"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="mt-5 min-h-11 w-full cursor-pointer rounded-md bg-white px-4 py-2.5 font-medium text-black transition-colors hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating an account" : "Create"}
            </button>
          </form>

          {error ? (
            <p className="mt-4 w-full max-w-[320px] break-words text-center text-sm font-medium text-red-400" role="alert">
              {error}
            </p>
          ) : (
            <div className="h-5 w-5 mt-4" />
          )}

          <p className="mt-5 max-w-full text-center text-sm text-gray-300">
            Already have an account?{" "}
            <Link to="/login" className="text-white underline cursor-pointer">
              Log in
            </Link>
          </p>
            </div>
          </div>
        </div>
      </div>
  );
}
