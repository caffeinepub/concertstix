import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useParams } from "@tanstack/react-router";
import { Calendar, Loader2, MapPin, Minus, Plus, Ticket } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useEvent, usePurchaseTickets } from "../hooks/useQueries";
import { formatEventDate, formatPrice } from "../utils/format";

export default function EventDetailPage() {
  const { id } = useParams({ from: "/event/$id" });
  const eventId = BigInt(id);
  const { data: event, isLoading } = useEvent(eventId);
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const purchaseTickets = usePurchaseTickets();
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return (
      <main
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12"
        data-ocid="event.loading_state"
      >
        <Skeleton className="w-full h-72 rounded-2xl bg-muted mb-8" />
        <Skeleton className="h-8 w-2/3 bg-muted mb-4" />
        <Skeleton className="h-4 w-1/2 bg-muted mb-2" />
        <Skeleton className="h-4 w-1/3 bg-muted" />
      </main>
    );
  }

  if (!event) {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        data-ocid="event.error_state"
      >
        <div className="text-center">
          <p className="text-xl font-bold text-foreground mb-2">
            Event not found
          </p>
          <p className="text-muted-foreground">
            This event may have been removed.
          </p>
        </div>
      </main>
    );
  }

  const available = Number(event.ticketsAvailable) - Number(event.ticketsSold);
  const isSoldOut = available <= 0;

  const handleBook = () => {
    if (!isAuthenticated) {
      toast.error("Please log in to book tickets");
      return;
    }
    purchaseTickets.mutate(
      { eventId, quantity: BigInt(quantity) },
      {
        onSuccess: () => {
          toast.success(
            `🎉 Booked ${quantity} ticket${quantity > 1 ? "s" : ""} for ${event.title}!`,
          );
        },
        onError: (err) => toast.error(err.message),
      },
    );
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Banner */}
        <div
          className="relative w-full rounded-2xl overflow-hidden mb-8"
          style={{ height: "360px" }}
        >
          {event.bannerImageId ? (
            <img
              src={event.bannerImageId.getDirectURL()}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full gradient-brand opacity-80" />
          )}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, oklch(0.09 0.025 280) 0%, transparent 60%)",
            }}
          />
          <div className="absolute bottom-6 left-6 right-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground uppercase tracking-tight drop-shadow-lg">
              {event.title}
            </h1>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card rounded-2xl card-glow p-6 space-y-4">
              <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                Event Details
              </h2>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-brand-purple mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Date & Time
                  </p>
                  <p className="font-semibold text-foreground">
                    {formatEventDate(event.date)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-purple mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Venue
                  </p>
                  <p className="font-semibold text-foreground">{event.venue}</p>
                  <p className="text-sm text-muted-foreground">
                    {event.city}, India
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Ticket className="w-5 h-5 text-brand-purple mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-0.5">
                    Availability
                  </p>
                  <p className="font-semibold text-foreground">
                    {isSoldOut ? "Sold Out" : `${available} tickets available`}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl card-glow p-6">
              <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-3">
                About This Event
              </h2>
              <p className="text-foreground leading-relaxed">
                {event.description}
              </p>
            </div>
          </div>

          {/* Booking panel */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-2xl card-glow p-6 sticky top-24">
              <div className="mb-5">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                  Price per ticket
                </p>
                <p className="text-3xl font-extrabold gradient-brand-text">
                  {formatPrice(event.price)}
                </p>
              </div>

              {!isSoldOut && (
                <div className="mb-5">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">
                    Quantity
                  </p>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="border-border hover:bg-accent"
                      data-ocid="booking.button"
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="text-xl font-bold text-foreground w-8 text-center">
                      {quantity}
                    </span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() =>
                        setQuantity((q) => Math.min(available, q + 1))
                      }
                      disabled={quantity >= available}
                      className="border-border hover:bg-accent"
                      data-ocid="booking.button"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-4 mb-5">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold text-foreground text-lg">
                    {formatPrice(event.price * BigInt(quantity))}
                  </span>
                </div>
              </div>

              {!isAuthenticated ? (
                <p className="text-center text-sm text-muted-foreground bg-muted rounded-xl p-3">
                  Please <strong className="text-foreground">login</strong> to
                  book tickets
                </p>
              ) : (
                <Button
                  onClick={handleBook}
                  disabled={isSoldOut || purchaseTickets.isPending}
                  className="w-full gradient-brand text-white font-bold uppercase tracking-wider rounded-full py-3"
                  data-ocid="booking.submit_button"
                >
                  {purchaseTickets.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                      Processing...
                    </>
                  ) : isSoldOut ? (
                    "Sold Out"
                  ) : (
                    `Book ${quantity} Ticket${quantity > 1 ? "s" : ""}`
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
