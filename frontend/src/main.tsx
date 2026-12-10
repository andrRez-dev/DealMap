import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";
import { Toaster } from "sonner";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />

      <Toaster
        position="top-right"
        richColors
        closeButton
        duration={4000}
        visibleToasts={3}
        theme="light"
        toastOptions={{
          style: {
            borderRadius: "14px",
            fontSize: "14px",
          },
        }}
      />
    </QueryClientProvider>
  </StrictMode>,
);
