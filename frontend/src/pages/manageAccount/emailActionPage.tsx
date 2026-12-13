import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  getFrontendRequestHeaders,
  getApiUrl,
  readResponse,
} from "../../components/shared/api/api";

type Props = {
  kind: "registration" | "email-change";
};

type MessageResponse = {
  message?: string;
};

type Status = {
  kind: "loading" | "success" | "error";
  message: string;
};

export default function EmailActionPage({ kind }: Props) {
  const location = useLocation();
  const [status, setStatus] = useState<Status>({
    kind: "loading",
    message: "Verifying your email...",
  });

  const api = import.meta.env.VITE_API_URL;
  const isEmailChange = kind === "email-change";

  useEffect(() => {
    let active = true;

    async function verifyEmail() {
      if (!api) {
        setStatus({
          kind: "error",
          message: "API configuration error.",
        });
        return;
      }

      if (!location.search) {
        setStatus({
          kind: "error",
          message: "This verification link is incomplete.",
        });
        return;
      }

      const endpoint = isEmailChange
        ? import.meta.env.VITE_API_ENDPOINT_USER_CHANGE_EMAIL
        : import.meta.env.VITE_API_ENDPOINT_USER_VERIFY_EMAIL;

      try {
        const response = await fetch(
          `${getApiUrl(endpoint)}${location.search}`,
          {
            headers: getFrontendRequestHeaders(),
          },
        );
        const data = await readResponse<MessageResponse>(
          response,
          "Unable to verify your email",
        );

        if (active) {
          setStatus({
            kind: "success",
            message: data.message || "Your email has been verified.",
          });
        }
      } catch (requestError) {
        if (active) {
          setStatus({
            kind: "error",
            message:
              requestError instanceof Error
                ? requestError.message
                : "Unable to connect to the server.",
          });
        }
      }
    }

    void verifyEmail();

    return () => {
      active = false;
    };
  }, [api, isEmailChange, location.search]);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#e9eee8] p-4 text-gray-900">
      <section className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-xl sm:p-9">
        <h1 className="text-2xl font-bold tracking-tight">
          {isEmailChange ? "Confirm your new email" : "Verify your email"}
        </h1>
        <p
          role={status.kind === "error" ? "alert" : "status"}
          className={`mt-3 text-sm leading-relaxed ${
            status.kind === "error"
              ? "text-red-700"
              : status.kind === "success"
                ? "text-green-800"
                : "text-gray-600"
          }`}
        >
          {status.message}
        </p>

        {status.kind !== "loading" && (
          <Link
            to="/login"
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-green-800"
          >
            <ArrowLeft size={16} />
            Go to sign in
          </Link>
        )}
      </section>
    </main>
  );
}
