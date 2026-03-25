import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useState } from "react";
import EventCard from "../components/EventCard";
import { useAllEvents } from "../hooks/useQueries";
import { toDisplayEvents } from "../types/events";

const INDIAN_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Surat",
  "Kanpur",
  "Nagpur",
  "Indore",
  "Thane",
  "Bhopal",
  "Visakhapatnam",
  "Pimpri-Chinchwad",
  "Patna",
  "Vadodara",
  "Ghaziabad",
  "Ludhiana",
  "Agra",
  "Nashik",
  "Faridabad",
  "Meerut",
  "Rajkot",
  "Varanasi",
  "Srinagar",
  "Aurangabad",
  "Amritsar",
  "Coimbatore",
  "Kochi",
  "Guwahati",
  "Chandigarh",
];

export default function HomePage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate();
  const selectedCity = (search as { city?: string }).city || "all";

  const [filterCity, setFilterCity] = useState(selectedCity);

  const { data: eventPairs, isLoading } = useAllEvents(
    selectedCity !== "all" ? selectedCity : undefined,
  );
  const events = eventPairs ? toDisplayEvents(eventPairs) : [];

  const handleCityChange = (city: string) => {
    setFilterCity(city);
    navigate({ to: "/", search: { city: city === "all" ? undefined : city } });
  };

  return (
    <main>
      {/* Hero */}
      <section
        className="relative min-h-[500px] flex items-center justify-center text-center overflow-hidden"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-concert.dim_1400x700.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, oklch(0.07 0.02 280 / 0.75) 0%, oklch(0.09 0.025 280 / 0.85) 60%, oklch(0.09 0.025 280) 100%)",
          }}
        />
        <div className="relative z-10 max-w-3xl mx-auto px-4 py-20">
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold uppercase tracking-tight leading-tight text-foreground mb-4"
          >
            LIVE MUSIC &{" "}
            <span className="gradient-brand-text">UNFORGETTABLE</span> NIGHTS
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-muted-foreground text-base sm:text-lg mb-8 max-w-xl mx-auto"
          >
            Discover the hottest concerts, festivals, and parties happening all
            across India. Get your tickets before they're gone.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <a href="#events">
              <Button
                className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full px-8 py-2.5 text-sm"
                data-ocid="hero.primary_button"
              >
                Explore Events
              </Button>
            </a>
            <Link to="/my-tickets">
              <Button
                variant="outline"
                className="border-border text-foreground font-semibold uppercase tracking-wider rounded-full px-8 py-2.5 text-sm hover:bg-accent"
                data-ocid="hero.secondary_button"
              >
                My Tickets
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* City filter strip */}
      <section
        className="border-b border-border/50 py-5"
        style={{ backgroundColor: "oklch(0.11 0.026 279)" }}
        id="events"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center gap-4 flex-wrap">
          <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider shrink-0">
            Find events in
          </span>
          <Select value={filterCity} onValueChange={handleCityChange}>
            <SelectTrigger
              className="w-48 bg-input border-border text-foreground"
              data-ocid="filter.select"
            >
              <SelectValue placeholder="All Cities" />
            </SelectTrigger>
            <SelectContent className="bg-popover border-border">
              <SelectItem value="all">All Cities</SelectItem>
              {INDIAN_CITIES.map((city) => (
                <SelectItem key={city} value={city}>
                  {city}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {selectedCity !== "all" && (
            <span className="text-sm text-muted-foreground">
              Showing events in{" "}
              <strong className="text-foreground">{selectedCity}</strong>
            </span>
          )}
        </div>
      </section>

      {/* Events grid */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold uppercase tracking-widest text-foreground">
            {selectedCity !== "all"
              ? `Events in ${selectedCity}`
              : "All Events"}
          </h2>
          <span className="text-sm text-muted-foreground">
            {!isLoading &&
              `${events.length} event${events.length !== 1 ? "s" : ""}`}
          </span>
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            data-ocid="events.loading_state"
          >
            {["s1", "s2", "s3", "s4", "s5", "s6"].map((k) => (
              <div
                key={k}
                className="bg-card rounded-2xl overflow-hidden card-glow"
              >
                <Skeleton className="w-full aspect-video bg-muted" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-4 w-3/4 bg-muted" />
                  <Skeleton className="h-3 w-1/2 bg-muted" />
                  <Skeleton className="h-8 w-24 bg-muted ml-auto rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 border border-dashed border-border/60 rounded-2xl"
            data-ocid="events.empty_state"
          >
            <div className="text-5xl mb-4">🎵</div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No events yet
            </h3>
            <p className="text-muted-foreground text-sm">
              {selectedCity !== "all"
                ? `No events found in ${selectedCity}. Try a different city.`
                : "Check back soon or visit the Admin Dashboard to add events."}
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, i) => (
              <motion.div
                key={event.id.toString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <EventCard id={event.id} event={event} index={i} />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
