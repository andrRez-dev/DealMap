import Login from "./pages/loginPage";
import Register from "./pages/registerPage";
import Main from "./pages/mainPage";
import InfoPage from "./pages/infoPage";
import NotFoundPage from "./pages/notFoundPage";
import PageTransition from "./components/animations/PageTransition";

import HomeContent from "./components/mainContent/homeContent";
import SearchContent from "./components/mainContent/searchContent";
import AddDealContent from "./components/mainContent/addOfferContent";
import MapContent from "./components/mainContent/mapContent";
import FavoriteContent from "./components/mainContent/favoriteContent";
import AccountPage from "./pages/manageAccount/accountPage";
import EmailActionPage from "./pages/manageAccount/emailActionPage";
import ForgotPasswordPage from "./pages/manageAccount/forgotPasswordPage";
import ResetPasswordPage from "./pages/manageAccount/resetPasswordPage";

import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getApiUrl } from "./components/shared/api/api";
import ApiConfigGuard from "./components/shared/api/ApiConfigGuard";

function ProtectedAuth() {
  const [status, setStatus] = useState<
    "checking" | "authorized" | "unauthorized" | "error"
  >("checking");

  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  useEffect(() => {
    async function checkToken() {
      const userToken = localStorage.getItem("client_token");
      const api = import.meta.env.VITE_API_URL;
      const token = import.meta.env.VITE_FRONTEND_TOKEN;

      if (!userToken) {
        setStatus("unauthorized");
        return;
      }

      if (!api || !token) {
        setStatus("error");
        return;
      }

      try {
        const response = await fetch(
          getApiUrl(import.meta.env.VITE_API_ENDPOINT_USER_CHECK_AUTH),
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
              "Content-type": "application/json",
              "X-Client-Token": userToken,
            },
          },
        );

        if (response.status === 401) {
          localStorage.removeItem("client_token");
          setStatus("unauthorized");
        } else if (response.ok) {
          const data = await response.json();
          setUserName(data.user_info?.name ?? "");
          setUserEmail(data.user_info?.email ?? "");
          setStatus("authorized");
        } else {
          setStatus("error");
        }
      } catch {
        setStatus("error");
      }
    }

    void checkToken();
  }, []);

  useEffect(() => {
    if (status === "error") {
      toast.error("Unable to verify authorization.", {
        id: "authorization-error",
      });
    }
  }, [status]);

  if (status === "checking") return <p>Checking authorization</p>;
  if (status === "unauthorized") return <Navigate to="/login" replace />;
  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#e9eee8] p-4">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-800"
        >
          Try again
        </button>
      </div>
    );
  }

  return <Outlet context={{ userName, userEmail }} />;
}

export default function App() {
  return (
    <ApiConfigGuard>
      <BrowserRouter>
        <main className="w-full min-w-0 min-h-screen h-screen">
          <Routes>
            <Route
              path="/"
              element={
                <PageTransition key="landing">
                  <InfoPage />
                </PageTransition>
              }
            />

            <Route
              path="/login"
              element={
                <PageTransition key="login">
                  <Login />
                </PageTransition>
              }
            />

            <Route
              path="/register"
              element={
                <PageTransition key="register">
                  <Register />
                </PageTransition>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PageTransition key="forgot-password">
                  <ForgotPasswordPage />
                </PageTransition>
              }
            />
            <Route
              path="/reset-password"
              element={
                <PageTransition key="reset-password">
                  <ResetPasswordPage />
                </PageTransition>
              }
            />
            <Route
              path="/user/email/verify"
              element={
                <PageTransition key="verify-email">
                  <EmailActionPage kind="registration" />
                </PageTransition>
              }
            />
            <Route
              path="/confirm-email-change"
              element={
                <PageTransition key="confirm-email-change">
                  <EmailActionPage kind="email-change" />
                </PageTransition>
              }
            />

            <Route element={<ProtectedAuth />}>
              {/* Outlet */}
              <Route path="/main" element={<Main />}>
                {/* default page after login */}
                <Route index element={<Navigate to="home" replace />} />
                <Route path="home" element={<HomeContent />} />
                <Route path="search" element={<SearchContent />} />
                <Route path="add" element={<AddDealContent />} />
                <Route path="map" element={<MapContent />} />
                <Route path="favorites" element={<FavoriteContent />} />
                <Route path="account" element={<AccountPage />} />
              </Route>
            </Route>

            <Route
              path="*"
              element={
                <PageTransition key="404" duration={0.6}>
                  <NotFoundPage />
                </PageTransition>
              }
            />
          </Routes>
        </main>
      </BrowserRouter>
    </ApiConfigGuard>
  );
}
