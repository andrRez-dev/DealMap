import type { ReactNode } from "react";
import { getMissingApiConfig } from "./api";

type Props = {
  children: ReactNode;
};

export default function ApiConfigGuard({ children }: Props) {
  const missing = getMissingApiConfig();

  if (missing.length === 0) {
    return children;
  }

  return (
    <main
      role="alert"
      className="flex min-h-dvh w-full items-center justify-center bg-[#e9eee8] p-4"
    >
      <div className="w-full max-w-xl rounded-2xl border border-red-200 bg-white p-6 text-center shadow-lg">
        <h1 className="text-lg font-bold text-red-800">API unavailable</h1>
        <p className="mt-2 text-sm text-gray-700">
          Missing required API configuration:
        </p>
        <code className="mt-3 block break-words rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">
          {missing.join(", ")}
        </code>
      </div>
    </main>
  );
}
