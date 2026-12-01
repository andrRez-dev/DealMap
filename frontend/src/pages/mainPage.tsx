import {
  MapPin,
  UserRoundArrowLeft,
  ChevronDown,
  House,
  Search,
  MapPinned,
  Heart,
  SquarePlus,
} from "lucide-react";

import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useState } from "react";

const panelElement = "flex flex-col items-center text-sm gap-1";
const chosen = "flex flex-col items-center text-sm gap-1 text-green-700";

type MapView = {
  center: [number, number];
  zoom: number;
};

export default function MainPage() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mapView, setMapView] = useState<MapView | null>(null);

  return (
    <div className="flex h-dvh max-h-dvh w-full min-w-0 flex-col overflow-hidden bg-[#e9eee8]">
      {/* Header */}
      <header className="flex h-[64px] min-h-[64px] w-full min-w-0 shrink-0 items-center justify-between gap-3 bg-white px-3 py-2 sm:h-[76px] sm:min-h-[76px] sm:px-6 lg:px-10">
        <div className="flex min-w-0 flex-col">

          {/* Clickable DealMap logo */}
          <Link
            to="/main/home"
            aria-label="Go to Home"
            className="flex min-w-0 items-center gap-2 cursor-pointer transition-opacity hover:opacity-80 active:opacity-60"
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-green-700 sm:h-10 sm:w-10">
              <MapPin
                aria-hidden="true"
                className="h-5 w-5 text-white sm:h-6 sm:w-6"
              />
            </div>
            <h1 className="text-xl font-bold ml-2">
              Deal<span className="text-green-700">Map</span>
            </h1>
          </Link>

          {/* Location */}
          <div className="mt-1 flex min-w-0 items-center gap-1 pl-1 text-xs text-gray-600 sm:text-sm">
            <p className="min-w-0 truncate">
              <span className="font-semibold text-[#26332a]">
                Klaipėda
              </span>
              {" — near me"}
            </p>
            <ChevronDown className="scale-80 mt-1" />
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={() => {
            localStorage.removeItem("client_token");
            navigate("/login");
          }}
          className="hover:scale-110 hover:text-green-700 cursor-pointer transition-all active:scale-90"
        >
          <UserRoundArrowLeft className="scale-110" />
        </button>
      </header>

      {/* main content of the page ⬇️  */}
      <div className="min-h-0 flex-1">
        <Outlet context={{ mapView, setMapView }} />
      </div>

      <footer className="relative">
        <div className="flex flex-row min-h-22 w-full bg-white items-center justify-center gap-25">
          <Link
            to="/main/home"
            className={
              pathname === "/main/home" ? `${chosen}` : `${panelElement}`
            }
          >
            <House />
            <p>Home</p>
          </Link>

          <Link
            to="/main/search"
            className={
              pathname === "/main/search" ? `${chosen}` : `${panelElement}`
            }
          >
            <Search />
            <p>Search</p>
          </Link>

          <Link
            to="/main/add"
            className={
              pathname === "/main/add" ? `${chosen}` : `${panelElement}`
            }
          >
            <SquarePlus />
            <p>Add</p>
          </Link>

          <Link
            to="/main/map"
            className={
              pathname === "/main/map" ? `${chosen}` : `${panelElement}`
            }
          >
            <MapPinned />
            <p>Map</p>
          </Link>

          <Link
            to="/main/favorites"
            className={
              pathname === "/main/favorites" ? `${chosen}` : `${panelElement}`
            }
          >
            <Heart />
            <p>Favorites</p>
          </Link>
        </div>
      </footer>
    </div>
  );
}