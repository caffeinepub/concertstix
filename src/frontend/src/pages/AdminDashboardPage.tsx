import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Calendar,
  ImagePlus,
  KeyRound,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import type { EventInput } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAllEvents,
  useCreateEvent,
  useDeleteEvent,
  useInitializeAdmin,
  useIsAdmin,
  useUpdateEvent,
} from "../hooks/useQueries";
import { toDisplayEvents } from "../types/events";
import { formatEventDateShort, formatPrice } from "../utils/format";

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

type FormState = {
  title: string;
  description: string;
  venue: string;
  city: string;
  date: string;
  price: string;
  ticketsAvailable: string;
  bannerBlob: ExternalBlob | null;
  bannerPreview: string | null;
  existingBanner: ExternalBlob | undefined;
};

function emptyForm(): FormState {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 7);
  return {
    title: "",
    description: "",
    venue: "",
    city: "Mumbai",
    date: tomorrow.toISOString().slice(0, 16),
    price: "500",
    ticketsAvailable: "500",
    bannerBlob: null,
    bannerPreview: null,
    existingBanner: undefined,
  };
}

export default function AdminDashboardPage() {
  const { loginStatus, identity, login } = useInternetIdentity();
  const isLoggedIn = loginStatus === "success" && !!identity;
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();

  const { data: eventPairs, isLoading: eventsLoading } = useAllEvents();
  const events = eventPairs ? toDisplayEvents(eventPairs) : [];

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const initializeAdmin = useInitializeAdmin();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [adminToken, setAdminToken] = useState("");

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm());
    setUploadProgress(null);
    setDialogOpen(true);
  }

  function openEdit(event: (typeof events)[0]) {
    setEditingId(event.id);
    setForm({
      title: event.title,
      description: event.description,
      venue: event.venue,
      city: event.city,
      date: event.date.slice(0, 16),
      price: String(Number(event.price)),
      ticketsAvailable: String(Number(event.ticketsAvailable)),
      bannerBlob: null,
      bannerPreview: event.bannerImageId?.getDirectURL() ?? null,
      existingBanner: event.bannerImageId as ExternalBlob | undefined,
    });
    setUploadProgress(null);
    setDialogOpen(true);
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
      setUploadProgress(pct);
    });
    const preview = URL.createObjectURL(new Blob([bytes], { type: file.type }));
    setForm((prev) => ({ ...prev, bannerBlob: blob, bannerPreview: preview }));
  }

  function clearBanner() {
    setForm((prev) => ({
      ...prev,
      bannerBlob: null,
      bannerPreview: null,
      existingBanner: undefined,
    }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function buildEventInput(): EventInput {
    const bannerImageId = form.bannerBlob
      ? form.bannerBlob
      : form.existingBanner;
    return {
      title: form.title,
      description: form.description,
      venue: form.venue,
      city: form.city,
      date: new Date(form.date).toISOString(),
      price: BigInt(Math.round(Number(form.price))),
      ticketsAvailable: BigInt(Math.round(Number(form.ticketsAvailable))),
      bannerImageId,
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const input = buildEventInput();
    if (editingId !== null) {
      updateEvent.mutate(
        { eventId: editingId, input },
        {
          onSuccess: () => {
            toast.success("Event updated!");
            setDialogOpen(false);
            setUploadProgress(null);
          },
          onError: (err) => toast.error(err.message),
        },
      );
    } else {
      createEvent.mutate(input, {
        onSuccess: () => {
          toast.success("Event created!");
          setDialogOpen(false);
          setUploadProgress(null);
        },
        onError: (err) => toast.error(err.message),
      });
    }
  }

  function handleDelete(id: bigint) {
    deleteEvent.mutate(id, {
      onSuccess: () => toast.success("Event deleted."),
      onError: (err) => toast.error(err.message),
    });
  }

  function handleClaimAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken.trim()) return;
    initializeAdmin.mutate(adminToken.trim(), {
      onSuccess: () => {
        toast.success("Admin access granted!");
        setAdminToken("");
      },
      onError: () => {
        toast.error("Invalid token. Check your Caffeine project settings.");
      },
    });
  }

  const isPending = createEvent.isPending || updateEvent.isPending;

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-4">
        <ShieldAlert className="w-16 h-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold uppercase tracking-tight">
          Admin Access Required
        </h1>
        <p className="text-muted-foreground">
          Please sign in to access the admin dashboard.
        </p>
        <Button
          onClick={() => login()}
          className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full px-8"
          data-ocid="admin.primary_button"
        >
          Sign In
        </Button>
      </main>
    );
  }

  if (adminLoading) {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </main>
    );
  }

  if (isAdmin === false) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-card border border-border rounded-2xl p-8 flex flex-col items-center gap-6 shadow-xl"
          data-ocid="admin.panel"
        >
          <div className="w-16 h-16 rounded-full gradient-brand flex items-center justify-center">
            <KeyRound className="w-8 h-8 text-white" />
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-extrabold uppercase tracking-tight mb-2">
              Claim Admin Access
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Enter your admin token to activate your admin account. Find your
              token in the Caffeine project settings.
            </p>
          </div>

          <form onSubmit={handleClaimAdmin} className="w-full space-y-4">
            <div>
              <Label
                htmlFor="admin-token"
                className="text-muted-foreground text-xs uppercase tracking-wider"
              >
                Admin Token
              </Label>
              <Input
                id="admin-token"
                type="password"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                placeholder="Paste your admin token here"
                required
                className="bg-input border-border text-foreground mt-1"
                data-ocid="admin.input"
              />
            </div>

            <Button
              type="submit"
              disabled={initializeAdmin.isPending || !adminToken.trim()}
              className="w-full gradient-brand text-white font-bold uppercase tracking-wider rounded-full"
              data-ocid="admin.submit_button"
            >
              {initializeAdmin.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Activating...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 mr-2" />
                  Activate Admin Access
                </>
              )}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            This only needs to be done once. The first person to use a valid
            token becomes the admin.
          </p>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold uppercase tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage events and tickets
            </p>
          </div>
          <Button
            onClick={openCreate}
            className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full"
            data-ocid="admin.primary_button"
          >
            <Plus className="w-4 h-4 mr-2" /> Create Event
          </Button>
        </div>

        {eventsLoading ? (
          <div
            className="flex items-center justify-center py-20"
            data-ocid="admin.loading_state"
          >
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : events.length === 0 ? (
          <div
            className="text-center py-24 border border-dashed border-border/60 rounded-2xl"
            data-ocid="admin.empty_state"
          >
            <div className="text-5xl mb-4">🎵</div>
            <p className="text-muted-foreground mb-4">
              No events yet. Create your first event!
            </p>
            <Button
              onClick={openCreate}
              className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full"
              data-ocid="admin.primary_button"
            >
              <Plus className="w-4 h-4 mr-2" /> Create Event
            </Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {events.map((event, i) => (
              <motion.div
                key={event.id.toString()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-card rounded-2xl card-glow p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
                data-ocid={`admin.item.${i + 1}`}
              >
                {/* Banner thumbnail */}
                <div className="w-full sm:w-24 h-20 rounded-xl overflow-hidden shrink-0">
                  {event.bannerImageId ? (
                    <img
                      src={event.bannerImageId.getDirectURL()}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full gradient-brand opacity-60 flex items-center justify-center">
                      <ImagePlus className="w-5 h-5 text-white/50" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-foreground mb-1">
                    {event.title}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatEventDateShort(event.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {event.venue}, {event.city}
                    </span>
                    <span className="font-medium text-foreground">
                      {formatPrice(event.price)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Ticket className="w-3.5 h-3.5" />
                      {Number(event.ticketsSold)} /{" "}
                      {Number(event.ticketsAvailable)} sold
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(event)}
                    className="border-border hover:bg-accent"
                    data-ocid={`admin.edit_button.${i + 1}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        data-ocid={`admin.delete_button.${i + 1}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent
                      className="bg-card border-border"
                      data-ocid="admin.dialog"
                    >
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Event</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete "{event.title}"? This
                          action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel
                          className="border-border"
                          data-ocid="admin.cancel_button"
                        >
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(event.id)}
                          className="bg-destructive text-destructive-foreground"
                          data-ocid="admin.confirm_button"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-w-lg max-h-[90vh] overflow-y-auto bg-card border-border"
          data-ocid="admin.dialog"
        >
          <DialogHeader>
            <DialogTitle className="text-foreground font-extrabold uppercase tracking-tight">
              {editingId !== null ? "Edit Event" : "Create Event"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {/* Banner upload */}
            <div>
              <Label className="text-muted-foreground text-xs uppercase tracking-wider">
                Banner Image
              </Label>
              <div className="mt-2">
                {form.bannerPreview ? (
                  <div className="relative w-full rounded-xl overflow-hidden aspect-video">
                    <img
                      src={form.bannerPreview}
                      alt="banner preview"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={clearBanner}
                      className="absolute top-2 right-2 bg-background/80 rounded-full p-1 hover:bg-background transition-colors"
                      data-ocid="admin.button"
                    >
                      <X className="w-4 h-4 text-foreground" />
                    </button>
                    {uploadProgress !== null && uploadProgress < 100 && (
                      <div className="absolute bottom-0 inset-x-0 p-2 bg-background/60">
                        <Progress value={uploadProgress} className="h-1" />
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full aspect-video rounded-xl border-2 border-dashed border-border hover:border-primary transition-colors flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-foreground"
                    data-ocid="admin.upload_button"
                  >
                    <ImagePlus className="w-8 h-8" />
                    <span className="text-sm font-medium">
                      Click to upload banner image
                    </span>
                    <span className="text-xs">JPG, PNG, WEBP</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  data-ocid="admin.upload_button"
                />
              </div>
            </div>

            <div>
              <Label
                htmlFor="title"
                className="text-muted-foreground text-xs uppercase tracking-wider"
              >
                Title
              </Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) =>
                  setForm((p) => ({ ...p, title: e.target.value }))
                }
                required
                className="bg-input border-border text-foreground mt-1"
                data-ocid="admin.input"
              />
            </div>

            <div>
              <Label
                htmlFor="description"
                className="text-muted-foreground text-xs uppercase tracking-wider"
              >
                Description
              </Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
                required
                className="bg-input border-border text-foreground mt-1"
                data-ocid="admin.textarea"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="venue"
                  className="text-muted-foreground text-xs uppercase tracking-wider"
                >
                  Venue
                </Label>
                <Input
                  id="venue"
                  value={form.venue}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, venue: e.target.value }))
                  }
                  required
                  placeholder="e.g. NSCI Dome"
                  className="bg-input border-border text-foreground mt-1"
                  data-ocid="admin.input"
                />
              </div>
              <div>
                <Label
                  htmlFor="city"
                  className="text-muted-foreground text-xs uppercase tracking-wider"
                >
                  City
                </Label>
                <Select
                  value={form.city}
                  onValueChange={(v) => setForm((p) => ({ ...p, city: v }))}
                >
                  <SelectTrigger
                    id="city"
                    className="bg-input border-border text-foreground mt-1"
                    data-ocid="admin.select"
                  >
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border-border">
                    {INDIAN_CITIES.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label
                  htmlFor="price"
                  className="text-muted-foreground text-xs uppercase tracking-wider"
                >
                  Price (₹)
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={form.price}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, price: e.target.value }))
                  }
                  min={0}
                  required
                  className="bg-input border-border text-foreground mt-1"
                  data-ocid="admin.input"
                />
              </div>
              <div>
                <Label
                  htmlFor="tickets"
                  className="text-muted-foreground text-xs uppercase tracking-wider"
                >
                  Total Tickets
                </Label>
                <Input
                  id="tickets"
                  type="number"
                  value={form.ticketsAvailable}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, ticketsAvailable: e.target.value }))
                  }
                  min={1}
                  required
                  className="bg-input border-border text-foreground mt-1"
                  data-ocid="admin.input"
                />
              </div>
            </div>

            <div>
              <Label
                htmlFor="date"
                className="text-muted-foreground text-xs uppercase tracking-wider"
              >
                Date & Time
              </Label>
              <Input
                id="date"
                type="datetime-local"
                value={form.date}
                onChange={(e) =>
                  setForm((p) => ({ ...p, date: e.target.value }))
                }
                required
                className="bg-input border-border text-foreground mt-1"
                data-ocid="admin.input"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-border hover:bg-accent"
                data-ocid="admin.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="gradient-brand text-white font-bold uppercase tracking-wider rounded-full"
                data-ocid="admin.submit_button"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                  </>
                ) : editingId !== null ? (
                  "Update Event"
                ) : (
                  "Create Event"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}
