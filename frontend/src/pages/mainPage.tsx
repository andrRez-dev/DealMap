import {
  MapPin,
  UserRoundArrowLeft,
  House,
  Search,
  MapPinned,
  Heart,
  SquarePlus,
} from "lucide-react";

import { Link, useOutlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "motion/react";

import { useState, useRef } from "react";
import PageTransition from "../components/animations/PageTransition";

const panelElement = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium text-gray-600 transition-colors hover:bg-green-50 hover:text-green-700 sm:text-sm";
const chosen = "flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-green-50 px-1 py-2 text-[10px] font-semibold text-green-700 transition-colors sm:text-sm";

type MapView = {
  center: [number, number];
  zoom: number;
};

export default function MainPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mapView, setMapView] = useState<MapView | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const outlet = useOutlet({ mapView, setMapView });

  return (
    <div className="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-[#e9eee8]">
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

        {/* Logout */}
        <button
          onClick={() => {
            localStorage.removeItem("client_token");
            navigate("/login");
          }}
          className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-xl text-gray-700 transition-colors hover:bg-green-50 hover:text-green-700 active:scale-95"
        >
          <UserRoundArrowLeft className="h-5 w-5 sm:h-6 sm:w-6" />
        </button>
      </header>

      {/* main content of the page ⬇️  */}
      <div ref={contentRef} className="h-0 min-h-0 w-full min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain [scrollbar-gutter:stable]">
        <AnimatePresence mode="wait" initial={false}>
  <PageTransition key={pathname}>
    {outlet}
  </PageTransition>
</AnimatePresence>
      </div>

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
