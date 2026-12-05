import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, ChevronRight } from "lucide-react";
import { useState, useMemo, useRef, useEffect } from "react";
import { US_STATES, CATEGORIES, fetchPrograms, type Program } from "@/data/programs";

import FeaturedProgramsCarousel from "@/components/FeaturedProgramsCarousel";
import CategoryFlashcard from "@/components/CategoryFlashcard";

const FEATURED_PROGRAM_NAMES = {
  energy: "Home Upgrades (Department of Energy)",
  water: "WaterSense Rebate Finder",
  transportation: "Alternative Fuels Data Center",
  recycling: "The Recycling Partnership",
} as const;

export default function Index() {
  const navigate = useNavigate();
  const [spotlights, setSpotlights] = useState<Program[]>([]);
  const [programsReady, setProgramsReady] = useState(false);
  const [heroReady, setHeroReady] = useState(false);
  useEffect(() => {
    let active = true;
    fetchPrograms().then((programs) => { if (active) setSpotlights(programs); }).catch(() => {}).finally(() => { if (active) setProgramsReady(true); });
    return () => { active = false; };
  }, []);
  const [search, setSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(
    () =>
      search.length > 0
        ? US_STATES.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()))
        : US_STATES,
    [search]
  );

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelectState = (code: string) => {
    setShowDropdown(false);
    setSearch("");
    const stateName = US_STATES.find((s) => s.code === code)?.name ?? code;
    navigate(`/states?state=${encodeURIComponent(stateName)}`);
  };

  return (
    <>
      <section data-crayon-ready={programsReady && heroReady} className="relative z-20 bg-background pt-20 pb-16 md:pt-28 md:pb-20">
        <div className="container text-center">
          <motion.h1 onAnimationComplete={() => setHeroReady(true)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="mx-auto max-w-5xl text-[clamp(3rem,6.8vw,6rem)] font-semibold leading-[1.04] tracking-[-0.055em]">
            A better home.<br />More within reach.
          </motion.h1>
          <p className="mx-auto mt-7 max-w-xl text-xl md:text-2xl leading-relaxed text-muted-foreground">
            Rebates, credits, and programs for your home.<br className="hidden sm:block" /> All in one place.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7">
            <button onClick={() => { setShowDropdown(true); dropdownRef.current?.querySelector('input')?.focus(); }}
              className="rounded-full bg-primary px-8 py-4 text-lg font-medium text-primary-foreground transition-opacity hover:opacity-80">
              Choose your state
            </button>
            <button onClick={() => navigate('/federal')} className="inline-flex items-center gap-1 text-lg font-medium text-primary hover:underline underline-offset-4">
              Browse federal programs <ChevronRight size={16} />
            </button>
          </div>
          <div className="relative mx-auto mt-9 max-w-lg text-left" ref={dropdownRef}>
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={22} />
            <input type="text" aria-label="Search for your state or territory" value={search}
              onChange={(e) => { setSearch(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)} onKeyDown={(e) => { if(e.key === 'Escape') setShowDropdown(false); if(e.key === 'Enter' && filtered.length === 1) handleSelectState(filtered[0].code); }}
              placeholder="Search your state or territory"
              className="w-full rounded-full border border-transparent bg-muted py-4 pl-14 pr-5 text-lg placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full z-50 mt-2 max-h-64 overflow-y-auto rounded-2xl border bg-background p-2 shadow-xl">
                {filtered.length > 0 ? filtered.map((state) => (
                  <button key={state.code} onClick={() => handleSelectState(state.code)} className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-lg hover:bg-muted">
                    {state.name}<ArrowRight size={14} className="text-muted-foreground" />
                  </button>
                )) : <p className="px-4 py-3 text-base text-muted-foreground">No matching states found.</p>}
              </div>
            )}
          </div>
          <button onClick={() => navigate('/local')} className="mt-5 text-base text-muted-foreground hover:text-foreground hover:underline underline-offset-4">
            Looking for local resources? Start here <span aria-hidden="true">↗</span>
          </button>
        </div>
      </section>
      <section className="container pb-20 md:pb-28" aria-label="Browse federal programs by category">
        <div className="grid gap-5 md:grid-cols-2 max-w-6xl mx-auto">
          {CATEGORIES.map((cat, index) => (
            <CategoryFlashcard key={cat.key} category={cat.key} label={cat.label} dark={index === 0}
              program={spotlights.find(program => program.name?.trim() === FEATURED_PROGRAM_NAMES[cat.key] && program.level === "federal")} />
          ))}
        </div>
      </section>
      <section className="bg-muted py-20 md:py-28">
        <div className="container max-w-3xl text-center">
          <p className="text-base font-medium text-muted-foreground mb-4">Why RISE?</p>
          <h2 className="text-4xl md:text-5xl leading-tight mb-6">Good for your home.<br />Easier on your wallet.</h2>
          <p className="text-lg leading-relaxed text-muted-foreground">Saving money shouldn't be complicated. RISE brings together residential incentives from across the country, so you can find what's available, understand who qualifies, and take the next step.</p>
          <button onClick={() => navigate('/about')} className="mt-7 inline-flex items-center gap-1 text-base font-medium text-primary hover:underline underline-offset-4">Get to know RISE <ChevronRight size={16} /></button>
        </div>
      </section>
      <FeaturedProgramsCarousel programs={CATEGORIES.flatMap(category => {
        const program = spotlights.find(item => item.name?.trim() === FEATURED_PROGRAM_NAMES[category.key] && item.level === "federal");
        return program ? [program] : [];
      })} />
    </>
  );
}
