import {
  MapPin,
  UserRound,
  UserRoundArrowLeft,
  House,
  Search,
  MapPinned,
  Heart,
  SquarePlus,
  ArrowUp,
  LogOut,
} from "lucide-react";

import {
  Link,
  useOutlet,
  useOutletContext,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";
import { LocationProvider } from "../components/shared/StoreDistance";
import { useState, useRef, useEffect } from "react";
import PageTransition from "../components/animations/PageTransition";

const panelElement = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 sm:text-sm";
const chosen = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-green-50 px-1 py-2 text-[10px] font-semibold text-green-700 transition-colors sm:text-sm";

type MapView = {
  center: [number, number];
  zoom: number;
};

export default function MainPage() {
  const navigate = useNavigate();
  const { userName } = useOutletContext<{
    userName: string;
  }>();
  const { pathname } = useLocation();
  const [mapView, setMapView] = useState<MapView | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const reduceMotion = useReducedMotion();
  const outlet = useOutlet({
    mapView,
    setMapView,
    userName,
  });

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  function handleLogout() {
    setShowLogoutConfirm(false);
    localStorage.removeItem("client_token");
    navigate("/", { replace: true });
  }

  useEffect(() => {
    if (!showLogoutConfirm) return;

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

  return (
    <div className="relative flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-[#e9eee8]">
      {/* Header */}
      <header className="flex h-16 min-h-16 w-full min-w-0 shrink-0 items-center justify-between gap-3 bg-white px-3 py-2 sm:h-19 sm:min-h-19 sm:px-6 lg:px-10">
        <div className="flex min-w-0 flex-col">
          {/* Clickable DealMap logo */}
          <Link
            to="/main/home"
            onClick={() => contentRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Go to Home"
            className="flex min-w-0 items-center gap-2 cursor-pointer transition-opacity hover:opacity-80 active:opacity-60"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-700 sm:h-10 sm:w-10">
              <MapPin
                aria-hidden="true"
                className="h-5 w-5 text-white sm:h-6 sm:w-6"
              />
            </div>
            <div className="flex min-w-0 flex-col">
              <h1 className="text-lg font-bold leading-tight sm:text-xl">
                Deal<span className="text-green-700">Map</span>
              </h1>
              <p className="truncate text-xs font-medium text-gray-600 sm:text-sm">Klaipėda</p>
            </div>
          </Link>
        </div>

        {/* User profile and logout */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-green-50 text-green-700 sm:grid">
              <UserRound className="h-5 w-5" />
            </div>

            <span
              title={userName}
              className="max-w-[100px] truncate text-xs font-semibold text-[#26332a] sm:max-w-[180px] sm:text-sm lg:max-w-[240px]"
            >
              {userName}
            </span>
          </div>

          <div className="h-7 w-px shrink-0 bg-gray-200" />

          <button
            type="button"
            title="Logout"
            aria-label="Logout"
            onClick={() => setShowLogoutConfirm(true)}
            className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700 active:scale-95"
          >
            <UserRoundArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
        </div>
      </header>

      {/* main content of the page ⬇️  */}
      <div
        ref={contentRef}
        onScroll={(event) => {
          setShowBackToTop(event.currentTarget.scrollTop > 400);
        }}
        className="h-0 min-h-0 w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]"
      >
        <LocationProvider>
          <AnimatePresence mode="wait" initial={false}>
            <PageTransition key={pathname}>
              {outlet}
            </PageTransition>
          </AnimatePresence>
        </LocationProvider>
      </div>

      <AnimatePresence>
        {showBackToTop && pathname !== "/main/map" && (
          <motion.button
            type="button"
            title="Back to top"
            aria-label="Back to top"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() =>
              contentRef.current?.scrollTo({
                top: 0,
                behavior: reduceMotion ? "instant" : "smooth",
              })
            }
            className="absolute bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-30 grid h-11 w-11 cursor-pointer place-items-center rounded-xl bg-green-700 text-white shadow-lg transition-colors hover:bg-green-800 active:scale-95 sm:bottom-[calc(6rem+env(safe-area-inset-bottom))] sm:right-6 sm:h-12 sm:w-12"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <footer className="relative z-20 w-full min-w-0 shrink-0 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid min-h-16 w-full max-w-4xl grid-cols-5 items-stretch gap-1 px-2 py-1 sm:min-h-20 sm:gap-3 sm:px-6 sm:py-2">
          <Link
            to="/main/home"
            className={
              pathname === "/main/home" ? `${chosen}` : `${panelElement}`
            }
          >
            <House className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <p>Home</p>
          </Link>

          <Link
            to="/main/search"
            className={
              pathname === "/main/search" ? `${chosen}` : `${panelElement}`
            }
          >
            <Search className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <p>Search</p>
          </Link>

          <Link
            to="/main/add"
            className={
              pathname === "/main/add" ? `${chosen}` : `${panelElement}`
            }
          >
            <SquarePlus className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <p>Add</p>
          </Link>

          <Link
            to="/main/map"
            className={
              pathname === "/main/map" ? `${chosen}` : `${panelElement}`
            }
          >
            <MapPinned className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <p>Map</p>
          </Link>

          <Link
            to="/main/favorites"
            className={
              pathname === "/main/favorites" ? `${chosen}` : `${panelElement}`
            }
          >
            <Heart className="h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <p>Favorites</p>
          </Link>
        </div>
      </footer>

      {/* Logout confirmation */}
      <AnimatePresence>
        {showLogoutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={() => setShowLogoutConfirm(false)}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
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
                Are you sure you want to log out of your
                DealMap account?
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
    </div>
  );
}
