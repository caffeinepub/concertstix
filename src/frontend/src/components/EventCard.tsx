import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Calendar, MapPin, Ticket } from "lucide-react";
import type { Event } from "../backend.d";
import { formatEventDateShort, formatPrice } from "../utils/format";

interface EventCardProps {
  id: bigint;
  event: Event;
  index?: number;
}

export default function EventCard({ id, event, index = 0 }: EventCardProps) {
  const available = Number(event.ticketsAvailable) - Number(event.ticketsSold);
  const isSoldOut = available <= 0;
  const isLimited =
    !isSoldOut && available < Number(event.ticketsAvailable) * 0.15;

  return (
    <div
      className="bg-card rounded-2xl overflow-hidden card-glow card-glow-hover flex flex-col"
      style={{ animationDelay: `${index * 60}ms` }}
      data-ocid={`events.item.${index + 1}`}
    >
      {/* Banner image */}
      <div className="relative w-full aspect-video overflow-hidden">
        {event.bannerImageId ? (
          <img
            src={event.bannerImageId.getDirectURL()}
            alt={event.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="w-full h-full gradient-brand opacity-80"
            style={{
              background: `linear-gradient(135deg, oklch(0.${id % 3n === 0n ? "40" : id % 3n === 1n ? "45" : "35"} 0.24 ${id % 3n === 0n ? "300" : id % 3n === 1n ? "320" : "280"}), oklch(0.20 0.03 278))`,
            }}
          />
        )}
        {/* Price badge */}
        <div className="absolute top-3 right-3">
          <span className="gradient-brand text-white text-xs font-bold px-3 py-1 rounded-full">
            {formatPrice(event.price)}
          </span>
        </div>
        {isSoldOut && (
          <div className="absolute inset-0 bg-background/70 flex items-center justify-center">
            <span className="text-muted-foreground font-bold uppercase tracking-widest text-sm">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div>
          <h3 className="font-bold text-base leading-snug line-clamp-2 text-foreground mb-1">
            {event.title}
          </h3>
          <p className="text-muted-foreground text-xs line-clamp-2">
            {event.description}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 shrink-0 text-brand-purple" />
            <span>{formatEventDateShort(event.date)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-brand-purple" />
            <span className="line-clamp-1">
              {event.venue}, {event.city}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5 shrink-0 text-brand-purple" />
            <span>
              {isSoldOut ? (
                "Sold Out"
              ) : isLimited ? (
                <span className="text-amber-400">{available} left</span>
              ) : (
                `${available} available`
              )}
            </span>
          </div>
        </div>

        <div className="mt-auto flex items-center gap-2">
          {isLimited && !isSoldOut && (
            <Badge variant="destructive" className="text-xs">
              Limited
            </Badge>
          )}
          <Link
            to="/event/$id"
            params={{ id: id.toString() }}
            className="ml-auto"
          >
            <Button
              size="sm"
              disabled={isSoldOut}
              className="gradient-brand text-white uppercase text-xs font-bold tracking-wider rounded-full px-5 disabled:opacity-50"
              data-ocid={`events.button.${index + 1}`}
            >
              Book Now
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
