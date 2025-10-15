import React from "react";
import { createRoot } from "react-dom/client";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import foxLogoUrl from "./fox-logo.png";

// FOXアプリデータ
const foxApps = [
  {
    id: "payroll-calculation",
    name: "給与計算",
    description: "従業員の給与計算を効率化するアプリです。",
    rating: 4.8,
    price: "無料",
    bgColor: "from-orange-400 to-orange-600",
    logo: foxLogoUrl
  },
  {
    id: "calendar-year-gift",
    name: "暦年贈与",
    description: "暦年贈与の管理をサポートするアプリです。",
    rating: 4.6,
    price: "無料",
    bgColor: "from-blue-400 to-blue-600",
    logo: foxLogoUrl
  },
  {
    id: "wage-increase-tax",
    name: "賃上げ促進税制",
    description: "賃上げ促進税制の計算をサポートするアプリです。",
    rating: 4.5,
    price: "無料",
    bgColor: "from-green-400 to-green-600",
    logo: foxLogoUrl
  },
];

function AppCard({ app }: { app: any }) {
  if (!app) return null;
  return (
    <div className="min-w-[220px] select-none max-w-[220px] w-[65vw] sm:w-[220px] self-stretch flex flex-col">
      <div className="w-full">
        <div className={`w-full aspect-square rounded-2xl bg-gradient-to-br ${app.bgColor} flex items-center justify-center ring ring-black/5 shadow-[0px_2px_6px_rgba(0,0,0,0.06)]`}>
          <img
            src={app.logo}
            alt={app.name}
            className="w-3/5 h-3/5 object-contain"
          />
        </div>
      </div>
      <div className="mt-3 flex flex-col flex-1 flex-auto">
        <div className="text-base font-medium truncate line-clamp-1">{app.name}</div>
        <div className="text-xs mt-1 text-black/60 flex items-center gap-1">
          <Star className="h-3 w-3" aria-hidden="true" />
          {app.rating?.toFixed ? app.rating.toFixed(1) : app.rating}
          {app.price ? <span>· {app.price}</span> : null}
          <span>· FOX</span>
        </div>
        {app.description ? (
          <div className="text-sm mt-2 text-black/80 flex-auto">
            {app.description}
          </div>
        ) : null}
        <div className="mt-5">
          <a
            href="https://fox.forone-ai.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer inline-flex items-center rounded-full bg-[#F46C21] text-white px-4 py-1.5 text-sm font-medium hover:opacity-90 active:opacity-100"
          >
            Use
          </a>
        </div>
      </div>
    </div>
  );
}

function App() {
  const apps = foxApps;
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "center",
    loop: false,
    containScroll: "trimSnaps",
    slidesToScroll: "auto",
    dragFree: false,
  });
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  React.useEffect(() => {
    if (!emblaApi) return;
    const updateButtons = () => {
      setCanPrev(emblaApi.canScrollPrev());
      setCanNext(emblaApi.canScrollNext());
    };
    updateButtons();
    emblaApi.on("select", updateButtons);
    emblaApi.on("reInit", updateButtons);
    return () => {
      emblaApi.off("select", updateButtons);
      emblaApi.off("reInit", updateButtons);
    };
  }, [emblaApi]);

  return (
    <div className="antialiased relative w-full text-black py-5 bg-white">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4 max-sm:mx-5 items-stretch">
          {apps.map((app) => (
            <AppCard key={app.id} app={app} />
          ))}
        </div>
      </div>
      {/* Edge gradients */}
      <div
        aria-hidden
        className={
          "pointer-events-none absolute inset-y-0 left-0 w-3 z-[5] transition-opacity duration-200 " +
          (canPrev ? "opacity-100" : "opacity-0")
        }
      >
        <div
          className="h-full w-full border-l border-black/15 bg-gradient-to-r from-black/10 to-transparent"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
          }}
        />
      </div>
      <div
        aria-hidden
        className={
          "pointer-events-none absolute inset-y-0 right-0 w-3 z-[5] transition-opacity duration-200 " +
          (canNext ? "opacity-100" : "opacity-0")
        }
      >
        <div
          className="h-full w-full border-r border-black/15 bg-gradient-to-l from-black/10 to-transparent"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
            maskImage:
              "linear-gradient(to bottom, transparent 0%, white 30%, white 70%, transparent 100%)",
          }}
        />
      </div>
      {canPrev && (
        <button
          aria-label="Previous"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center h-8 w-8 rounded-full bg-white text-black shadow-lg ring ring-black/5 hover:bg-white"
          onClick={() => emblaApi && emblaApi.scrollPrev()}
          type="button"
        >
          <ArrowLeft
            strokeWidth={1.5}
            className="h-4.5 w-4.5"
            aria-hidden="true"
          />
        </button>
      )}
      {canNext && (
        <button
          aria-label="Next"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center h-8 w-8 rounded-full bg-white text-black shadow-lg ring ring-black/5 hover:bg-white"
          onClick={() => emblaApi && emblaApi.scrollNext()}
          type="button"
        >
          <ArrowRight
            strokeWidth={1.5}
            className="h-4.5 w-4.5"
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}

createRoot(document.getElementById("e-gov-article-root")!).render(<App />);

