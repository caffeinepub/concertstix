import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Calendar, Loader2, MapPin, Ticket } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAllEvents, useCallerTickets } from "../hooks/useQueries";
import { formatEventDateShort, formatPrice } from "../utils/format";

export default function MyTicketsPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  const { data: tickets, isLoading: ticketsLoading } = useCallerTickets();
  const { data: eventPairs } = useAllEvents();

  const eventMap = new Map(
    (eventPairs ?? []).map(([id, event]) => [id.toString(), event]),
  );

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <Ticket className="w-16 h-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold uppercase tracking-tight">
          My Tickets
        </h1>
        <p className="text-muted-foreground text-center max-w-sm">
          Sign in to view your purchased tickets and upcoming events.
        </p>
        <Button
          onClick={() => login()}
          disabled={isLoggingIn}
          className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full px-8"
          data-ocid="tickets.primary_button"
        >
          {isLoggingIn ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Signing in...
            </>
          ) : (
            "Login"
          )}
        </Button>
      </main>
    );
  }

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold uppercase tracking-tight mb-1">
            My Tickets
          </h1>
          <p className="text-muted-foreground">
            Your booked events and concert passes
          </p>
        </div>

        {ticketsLoading ? (
          <div className="space-y-4" data-ocid="tickets.loading_state">
            {["sk-a", "sk-b", "sk-c"].map((k) => (
              <Skeleton key={k} className="h-28 w-full rounded-2xl bg-muted" />
            ))}
          </div>
        ) : !tickets || tickets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 border border-dashed border-border/60 rounded-2xl"
            data-ocid="tickets.empty_state"
          >
            <Ticket className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No tickets yet
            </h3>
            <p className="text-muted-foreground text-sm mb-6">
              You haven't booked any tickets yet.
            </p>
            <Link to="/" search={{ city: undefined }}>
              <Button
                className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full px-8"
                data-ocid="tickets.primary_button"
              >
                Browse Events
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-4">
            {tickets.map((ticket, i) => {
              const event = eventMap.get(ticket.eventId.toString());
              return (
                <motion.div
                  key={ticket.id.toString()}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-card rounded-2xl card-glow p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                  data-ocid={`tickets.item.${i + 1}`}
                >
                  {/* Ticket color stripe */}
                  <div className="w-2 h-full min-h-[60px] rounded-full gradient-brand shrink-0" />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-lg text-foreground mb-1">
                      {event?.title ?? `Event #${ticket.eventId}`}
                    </h3>
                    {event && (
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatEventDateShort(event.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" />
                          {event.venue}, {event.city}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <span className="gradient-brand text-white text-xs font-bold px-3 py-1 rounded-full">
                      {Number(ticket.quantity)} ticket
                      {Number(ticket.quantity) > 1 ? "s" : ""}
                    </span>
                    {event && (
                      <span className="text-sm font-bold gradient-brand-text">
                        {formatPrice(event.price * ticket.quantity)}
                      </span>
                    )}
                  </div>

                  {event && (
                    <Link
                      to="/event/$id"
                      params={{ id: ticket.eventId.toString() }}
                    >
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-border hover:bg-accent"
                        data-ocid={`tickets.button.${i + 1}`}
                      >
                        View Event
                      </Button>
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </main>
  );
}
