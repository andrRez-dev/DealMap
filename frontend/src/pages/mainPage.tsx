import {
  MapPin,
  UserRound,
  House,
  Search,
  MapPinned,
  Heart,
  SquarePlus,
  ArrowUp,
} from "lucide-react";

import {
  Link,
  useOutlet,
  useOutletContext,
  useLocation,
} from "react-router-dom";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LocationProvider } from "../components/shared/hooks/StoreDistance";
import { useState, useRef } from "react";
import PageTransition from "../components/animations/PageTransition";

const panelElement =
  "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 sm:text-sm";
const chosen =
  "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-green-50 px-1 py-2 text-[10px] font-semibold text-green-700 transition-colors sm:text-sm";

type MapView = {
  center: [number, number];
  zoom: number;
};

export default function MainPage() {
  const { userName, userEmail } = useOutletContext<{
    userName: string;
    userEmail: string;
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
    userEmail,
  });

  return (
    <div className="relative flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-[#e9eee8]">
      {/* Header */}
      <header className="flex h-16 min-h-16 w-full min-w-0 shrink-0 items-center justify-between gap-3 bg-white px-3 py-2 sm:h-19 sm:min-h-19 sm:px-6 lg:px-10">
        <div className="flex min-w-0 flex-col">
          {/* Clickable DealMap logo */}
          <Link
            to="/main/home"
            onClick={() =>
              contentRef.current?.scrollTo({ top: 0, behavior: "smooth" })
            }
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
              <p className="truncate text-xs font-medium text-gray-600 sm:text-sm">
                Klaipėda
              </p>
            </div>
          </Link>
        </div>

        {/* User profile */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Link
            to="/main/account"
            aria-label="Account settings"
            className="flex min-w-0 items-center gap-2 rounded-lg transition-colors hover:text-green-700"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-green-600 bg-green-50 text-green-700">
              <UserRound className="h-7 w-7 " />
            </div>

            <span
              title={userName}
              className="hidden max-w-25 truncate text-xs font-semibold text-[#26332a] sm:block sm:max-w-45 sm:text-sm lg:max-w-60 lg:text-lg"
            >
              {userName}
            </span>
          </Link>
        </div>
      </header>

      {/* main content of the page ⬇️  */}
      <div
        ref={contentRef}
        onScroll={(event) => {
          setShowBackToTop(event.currentTarget.scrollTop > 400);
        }}
        className="h-0 min-h-0 w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain scrollbar-gutter-stable"
      >
        <LocationProvider>
          <AnimatePresence mode="wait" initial={false}>
            <PageTransition key={pathname}>{outlet}</PageTransition>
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
    </div>
  );
}
