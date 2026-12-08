import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  const isLoggedIn = Boolean(localStorage.getItem("client_token"));
  const homePath = isLoggedIn ? "/main/home" : "/";

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[#e9eee8] text-gray-900">

      {/* Main content */}
      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-4 text-center">

        {/* Error label */}
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-100 px-3 py-1.5 text-xs font-semibold tracking-widest text-green-700">
          <span className="h-2 w-2 rounded-full bg-green-600" />
          ERROR 404
        </div>

        {/* Map illustration */}
        <div className="relative mb-4 flex aspect-[16/10] w-full max-w-[440px] items-center justify-center overflow-hidden rounded-2xl border border-green-200 bg-white shadow-xl lg:max-w-[min(440px,48dvh)]">
          <svg
            viewBox="0 0 560 350"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {/* Main roads */}
            <g
              fill="none"
              stroke="#86efac"
              strokeWidth="9"
              opacity="0.45"
            >
              <path d="M-20 50 L580 220" />
              <path d="M-20 250 L580 60" />
              <path d="M90 -20 L180 370" />
              <path d="M300 -20 L390 370" />
              <path d="M500 -20 L420 370" />
              <path d="M-20 320 L580 280" />
            </g>

            {/* Secondary roads */}
            <g
              fill="none"
              stroke="#86efac"
              strokeWidth="3"
              opacity="0.35"
            >
              <path d="M0 130 L560 170" />
              <path d="M210 0 L260 350" />
              <path d="M0 200 L560 310" />
              <path d="M420 0 L470 350" />
            </g>
          </svg>

          {/* Error number */}
          <span className="relative select-none text-[clamp(4rem,min(24vw,18dvh),10rem)] font-black leading-none tracking-tighter text-green-800">
            404
          </span>
        </div>

        {/* Heading */}
        <h1 className="max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          Oops! You're{" "}
          <span className="text-green-700">
            off the map.
          </span>
        </h1>

        {/* Description */}
        <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-600 sm:text-base">
          The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Back to Home */}
        <Link
          to={homePath}
          className="mt-4 inline-flex min-h-12 w-full max-w-[280px] items-center justify-center gap-3 rounded-xl bg-green-700 px-6 py-3.5 font-semibold text-white shadow-md transition-colors hover:bg-green-800 sm:w-auto"
        >
          <ArrowLeft size={20} />
          Back to Home
        </Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-3 text-center">
        <p className="text-xs tracking-wide text-gray-500 sm:text-sm">
          DealMap — Spend less. Find more.
        </p>
      </footer>

    </div>
  );
}