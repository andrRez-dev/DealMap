import { Link } from "react-router-dom";
import ShareDeal from "../components/images/shareDeal.png";
import DealPlace from "../components/images/dealPlace.png";
import ScrollReveal from "../components/animations/ScrollReveal";

export default function InfoPage() {
  return (
    <div className="min-h-dvh w-full max-w-full min-w-0 overflow-x-clip bg-[#e9eee8] text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 md:min-h-20 lg:px-8">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="shrink-0 text-xl font-bold sm:text-2xl"
          >
            Deal<span className="text-green-700">Map</span>
          </Link>

          <div className="hidden md:flex items-center gap-20 text-gray-700 font-medium">
            <a href="#features" className="hover:text-green-700 transition-all">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-green-700 transition-all">
              How it works
            </a>
            <a href="#community" className="hover:text-green-700 transition-all">
              Community
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="border border-gray-400 px-4 py-2 rounded-md text-sm hover:bg-green-50 hover:text-green-800 transition-all"
            >
              Log in
            </Link>

            <Link
              to="/register"
              className="bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-800 transition-all"
            >
              Sign up
            </Link>
          </div>
        </div>
      </header>

      <main className="w-full min-w-0 max-w-full">
        {/* Hero */}
        <section className="mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-12 lg:px-8 lg:py-24">
          <div className="min-w-0">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-100 px-3 py-2 text-[10px] font-semibold text-green-700 sm:px-4 sm:text-xs">
              <span className="h-2 w-2 shrink-0 rounded-full 	bg-green-200" />
              LOCAL DEALS IN ONE PLACE
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] mt-5 sm:mt-7">
              Spend less.
              <span className="block text-green-700">Find more.</span>
            </h1>

            <p className="text-gray-700 text-lg leading-8 max-w-xl mt-7">
              Discover discounts in nearby stores, compare offers and help the
              community keep local deals up to date.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-9">
              <Link
                to="/register"
                className="bg-green-700 text-white px-7 py-3 rounded-md font-medium text-center hover:bg-green-800 transition-all"
              >
                Get started →
              </Link>

              <Link
                to="/login"
                className="border border-gray-400 px-7 py-3 rounded-md font-medium text-center hover:bg-green-50 hover:text-green-800 transition-all"
              >
                I already have an account
              </Link>
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600 mt-8">
              <span>Find deals</span>
              <span>•</span>
              <span>Compare prices</span>
              <span>•</span>
              <span>Save money</span>
            </div>
          </div>

          <div className="relative min-w-0 min-h-[340px] sm:min-h-[420px] lg:min-h-[500px] flex items-center justify-center">
            <div className="absolute w-full max-w-[420px] aspect-square rounded-full bg-green-100 border border-green-200 overflow-hidden">
              <div className="absolute top-1/3 w-full h-5 bg-green-200 rotate-12" />
              <div className="absolute top-2/3 w-full h-5 bg-green-200 -rotate-12" />
              <div className="absolute left-1/3 h-full w-5 bg-green-200 rotate-12" />
              <div className="absolute left-2/3 h-full w-5 bg-green-200 -rotate-12" />
            </div>

            <div className="absolute top-10 right-14 w-12 h-12 	bg-green-200 text-green-800 rounded-full border-4 border-[#e9eee8] flex items-center justify-center font-bold">
              %
            </div>

            <div className="absolute bottom-16 left-10 w-12 h-12 	bg-green-200 text-green-800 rounded-full border-4 border-[#e9eee8] flex items-center justify-center font-bold">
              %
            </div>

            <div className="absolute bottom-5 right-20 w-12 h-12 	bg-green-200 text-green-800 rounded-full border-4 border-[#e9eee8] flex items-center justify-center font-bold">
              %
            </div>

            <div className="relative z-10 bg-white border border-gray-200 rounded-xl p-6 w-full max-w-sm shadow-2xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="w-2 h-2 	bg-green-200 rounded-full" />
                  DEAL NEAR YOU
                </div>

                <span className="text-xs bg-green-100 border border-green-200 text-green-700 px-2 py-1 rounded-md">
                  0.8 km
                </span>
              </div>

              <p className="text-gray-600 text-sm mt-6">Grocery</p>

              <h3 className="text-2xl font-semibold mt-1">
                Discounted product
              </h3>

              <div className="flex justify-between items-end mt-6">
                <div className="flex items-center gap-3">
                  <span className="line-through text-gray-500">€5.29</span>
                  <span className="text-3xl font-bold">€3.99</span>
                </div>

                <span className="	bg-green-200 text-green-800 px-3 py-1 rounded-md font-bold">
                  -25%
                </span>
              </div>

              <div className="border-t border-gray-200 mt-6 pt-5 flex justify-between text-xs">
                <span className="text-gray-600">📍 Local store</span>

                <span className="text-green-700">✓ Recently verified</span>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border-y border-gray-200 py-24">
          <ScrollReveal className="max-w-4xl mx-auto px-6 text-center">
            <p className="text-green-700 text-xs font-bold tracking-widest">
              THE PROBLEM
            </p>

            <h2 className="text-4xl md:text-5xl font-bold mt-5">
              Great deals exist.
              <span className="block text-gray-600 mt-2">
                Finding them shouldn't be difficult.
              </span>
            </h2>

            <p className="text-gray-700 text-lg leading-8 mt-7">
              Discounts are scattered across store websites, apps,
              advertisements and flyers. DealMap brings them together so you can
              spend less time searching and more time saving.
            </p>
          </ScrollReveal>
        </section>

        {/* Features */}
        <section
          id="features"
          className="mx-auto w-full max-w-7xl scroll-mt-32 md:scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
        >
          <p className="text-xs font-bold tracking-widest text-green-700">
            WHY DEALMAP?
          </p>

          <h2 className="text-4xl md:text-5xl font-bold max-w-2xl mt-4">
            Everything you need to find a better deal.
          </h2>

          <ScrollReveal className="grid md:grid-cols-2 gap-5 mt-14">
            <article className="bg-white border border-gray-200 hover:border-green-600 rounded-xl p-8 transition-all">
              <div className="flex justify-between">
                <div className="w-14 h-14 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center text-2xl">
                  📍
                </div>

                <span className="text-gray-600 font-bold">01</span>
              </div>

              <h3 className="text-xl font-semibold mt-7">
                Explore nearby deals
              </h3>

              <p className="text-gray-600 leading-7 mt-3">
                Discover promotions around you using an interactive map with
                discount locations and nearby stores.
              </p>
            </article>

            <article className="bg-white border border-gray-200 hover:border-green-600 rounded-xl p-8 transition-all">
              <div className="flex justify-between">
                <div className="w-14 h-14 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center text-2xl">
                  🔎
                </div>

                <span className="text-gray-600 font-bold">02</span>
              </div>

              <h3 className="text-xl font-semibold mt-7">Search products</h3>

              <p className="text-gray-600 leading-7 mt-3">
                Search for products or categories and quickly find stores
                offering available promotions.
              </p>
            </article>

            <article className="bg-white border border-gray-200 hover:border-green-600 rounded-xl p-8 transition-all">
              <div className="flex justify-between">
                <div className="w-14 h-14 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center text-green-700 text-xl font-bold">
                  €
                </div>

                <span className="text-gray-600 font-bold">03</span>
              </div>

              <h3 className="text-xl font-semibold mt-7">Compare offers</h3>

              <p className="text-gray-600 leading-7 mt-3">
                Compare prices, discounts and distance before deciding which
                store is worth visiting.
              </p>
            </article>

            <article className="bg-white border border-gray-200 hover:border-green-600 rounded-xl p-8 transition-all">
              <div className="flex justify-between">
                <div className="w-14 h-14 bg-green-50 border border-green-200 rounded-xl flex items-center justify-center text-green-700 text-xl font-bold">
                  ✓
                </div>

                <span className="text-gray-600 font-bold">04</span>
              </div>

              <h3 className="text-xl font-semibold mt-7">Verify discounts</h3>

              <p className="text-gray-600 leading-7 mt-3">
                Confirm whether a promotion is still active and help keep
                DealMap accurate for everyone.
              </p>
            </article>
          </ScrollReveal>
        </section>

        <section
          id="how-it-works"
          className="scroll-mt-32 md:scroll-mt-24 border-y border-gray-200 bg-white py-14 sm:py-20 lg:py-24"
        >
          <div className="max-w-7xl mx-auto px-6">
            <p className="text-green-700 text-xs font-bold tracking-widest">
              HOW IT WORKS
            </p>

            <h2 className="text-4xl md:text-5xl font-bold mt-4">
              From search to savings.
            </h2>

            <div className="grid md:grid-cols-4 gap-8 mt-16">
              {[
                ["1", "Search", "Enter a product or browse a category."],
                ["2", "Discover", "Find available discounts at nearby stores."],
                ["3", "Compare", "Compare price, discount and distance."],
                ["4", "Save", "Choose the best offer and save money."],
              ].map(([number, title, description]) => (
                <ScrollReveal
                  key={number}
                  delay={(Number(number) - 1) * 0.1}
                  >
                  <div className="w-14 h-14 	bg-green-200 text-green-800 rounded-full flex items-center justify-center font-bold text-lg">
                    {number}
                  </div>

                  <div className="hidden md:block h-px bg-green-200 mt-6" />

                  <h3 className="text-xl font-semibold mt-6">{title}</h3>

                  <p className="text-gray-600 leading-6 mt-2">{description}</p>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* Community */}
        <section
          id="community"
          className="mx-auto w-full max-w-7xl scroll-mt-32 md:scroll-mt-24 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
        >
          <ScrollReveal className="grid min-w-0 overflow-hidden rounded-2xl border border-green-200 bg-green-50 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col justify-center p-5 sm:p-8 md:p-12 lg:p-14">
              <p className="text-xs font-bold tracking-widest text-green-700">
                COMMUNITY POWERED
              </p>

              <h2 className="text-4xl md:text-5xl font-bold mt-4">
                See a deal?
                <span className="block text-green-700">Share it.</span>
              </h2>

              <p className="text-gray-600 leading-7 mt-6">
                DealMap is powered by its users. Add promotions you find in
                local stores and help others save money. Other users can confirm
                whether the deal is still available.
              </p>
            </div>

            <div className="relative min-h-110">
              <img
                src={ShareDeal}
                alt="DealMap community"
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/5" />

              <div className="absolute bottom-6 left-6 right-6 bg-white/95 border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-600">COMMUNITY DEAL</p>

                    <p className="font-semibold mt-1">
                      Added by a DealMap user
                    </p>
                  </div>

                  <div className="text-green-700 font-medium">✓ Verified</div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-28">
          <ScrollReveal className="bg-green-50 border border-green-200 rounded-2xl overflow-hidden grid lg:grid-cols-2">
            <div className="relative min-h-100">
              <img
                src={DealPlace}
                alt="Discover local deals"
                className="absolute inset-0 w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-black/5" />
            </div>

            <div className="p-8 md:p-14 flex flex-col justify-center">
              <p className="text-green-700 text-xs font-bold tracking-widest">
                DISCOVER LOCAL OFFERS
              </p>

              <h2 className="text-4xl font-bold mt-4">
                One place for deals around you.
              </h2>

              <p className="text-gray-600 leading-7 mt-5">
                Instead of checking multiple store websites and applications,
                use DealMap to discover and compare nearby promotions.
              </p>
            </div>
          </ScrollReveal>
        </section>

        <section className="bg-white border-t border-gray-200 py-28">
          <ScrollReveal className="max-w-3xl mx-auto px-6 text-center">
            <div className="w-16 h-16 mx-auto 	bg-green-200 text-green-800 rounded-xl flex items-center justify-center text-2xl font-bold">
              %
            </div>

            <h2 className="text-4xl md:text-5xl font-bold mt-8">
              Ready to start saving?
            </h2>

            <p className="text-gray-600 text-lg mt-5">
              Create your DealMap account and discover discounts near you.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-3 mt-8">
              <Link
                to="/register"
                className="bg-green-700 text-white px-7 py-3 rounded-md font-medium hover:bg-green-800 transition-all"
              >
                Create free account
              </Link>

              <Link
                to="/login"
                className="border border-gray-500 px-7 py-3 rounded-md hover:bg-green-50 hover:text-green-800 transition-all"
              >
                Log in
              </Link>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <footer className="border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-9 flex flex-col md:flex-row justify-between items-center gap-5">
          <Link to="/" className="text-xl font-bold">
            Deal<span className="text-green-700">Map</span>
          </Link>

          <p className="text-gray-600 text-sm">Local discounts on one map.</p>

          <p className="text-gray-500 text-sm">
            Agile Software Development Team Project
          </p>
        </div>
      </footer>
    </div>
  );
}
