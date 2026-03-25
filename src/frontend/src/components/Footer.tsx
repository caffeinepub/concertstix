import { Link } from "@tanstack/react-router";
import { Music2 } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer
      className="border-t border-border/50 mt-16"
      style={{ backgroundColor: "oklch(0.09 0.022 279)" }}
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
                <Music2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-extrabold text-lg">
                <span className="gradient-brand-text">Concert</span>
                <span className="text-foreground">Stix</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Your gateway to the best live music events and parties across
              India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2">
              {[
                ["Home", "/"],
                ["Events", "/"],
                ["My Tickets", "/my-tickets"],
              ].map(([label, to]) => (
                <li key={label}>
                  <Link
                    to={to as "/"}
                    search={{ city: undefined }}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-ocid="footer.link"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popular Cities */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Popular Cities
            </h4>
            <ul className="space-y-2">
              {[
                "Mumbai",
                "Delhi",
                "Bengaluru",
                "Hyderabad",
                "Pune",
                "Chennai",
              ].map((city) => (
                <li key={city}>
                  <Link
                    to="/"
                    search={{ city }}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    data-ocid="footer.link"
                  >
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
              Customer Support
            </h4>
            <ul className="space-y-2">
              {[
                "Help Center",
                "Contact Us",
                "Refund Policy",
                "Terms of Service",
              ].map((item) => (
                <li key={item}>
                  <span className="text-sm text-muted-foreground cursor-default">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border/40 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            © {year} ConcertStix. Built with ❤️ using{" "}
            <a
              href={caffeineUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
