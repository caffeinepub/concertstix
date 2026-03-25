import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Loader2, Music2, Search, Settings, Ticket } from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

export default function Navbar() {
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";
  const { data: isAdmin } = useIsAdmin();
  const [searchValue, setSearchValue] = useState("");
  const navigate = useNavigate();

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error("Login error:", error);
        if (error.message === "User is already authenticated") {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      navigate({ to: "/", search: { city: searchValue.trim() } });
    }
  };

  return (
    <header
      className="sticky top-0 z-50 border-b border-border/50 backdrop-blur-md"
      style={{ backgroundColor: "oklch(0.11 0.026 279 / 0.95)" }}
    >
      <nav className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">
        {/* Logo */}
        <Link
          to="/"
          search={{ city: undefined }}
          className="flex items-center gap-2 shrink-0"
          data-ocid="nav.link"
        >
          <div className="w-8 h-8 rounded-lg gradient-brand flex items-center justify-center">
            <Music2 className="w-4 h-4 text-white" />
          </div>
          <span className="font-extrabold text-lg tracking-tight">
            <span className="gradient-brand-text">Concert</span>
            <span className="text-foreground">Stix</span>
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1 ml-4">
          <Link
            to="/"
            search={{ city: undefined }}
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
            data-ocid="nav.link"
          >
            Home
          </Link>
          <Link
            to="/"
            search={{ city: undefined }}
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
            data-ocid="nav.link"
          >
            Events
          </Link>
          <Link
            to="/my-tickets"
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
            data-ocid="nav.link"
          >
            My Tickets
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
              data-ocid="nav.link"
            >
              Admin
            </Link>
          )}
        </div>

        {/* Search */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-xs ml-auto"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search city..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-input border border-border rounded-full text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              data-ocid="nav.search_input"
            />
          </div>
        </form>

        {/* Auth buttons */}
        <div className="flex items-center gap-2 ml-2">
          {isAuthenticated ? (
            <>
              <Link
                to="/my-tickets"
                className="hidden sm:flex"
                data-ocid="nav.link"
              >
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  <Ticket className="w-4 h-4" />
                  <span className="hidden lg:inline">Tickets</span>
                </Button>
              </Link>
              <Button
                size="sm"
                variant="outline"
                onClick={handleAuth}
                className="border-border text-foreground hover:bg-accent uppercase text-xs tracking-wider"
                data-ocid="nav.button"
              >
                Logout
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              onClick={handleAuth}
              disabled={isLoggingIn}
              className="gradient-brand text-white uppercase text-xs tracking-wider font-semibold rounded-full px-5"
              data-ocid="nav.button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-3 h-3 mr-1.5 animate-spin" /> Signing
                  in...
                </>
              ) : (
                "Login"
              )}
            </Button>
          )}
          {/* Admin Login button - always visible */}
          <Link to="/admin" data-ocid="nav.link">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 border-amber-500/50 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300 uppercase text-xs tracking-wider font-semibold"
              data-ocid="nav.button"
            >
              <Settings className="w-3 h-3" />
              <span>Admin</span>
            </Button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
