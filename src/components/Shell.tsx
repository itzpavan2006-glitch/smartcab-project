import { Link, useRouter } from "@tanstack/react-router";
import { Car, LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, setApiBase, getApiBase } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Navbar() {
  const router = useRouter();
  const [session, setSession] = useState<ReturnType<typeof getSession>>(null);
  const [base, setBase] = useState("");

  useEffect(() => {
    setSession(getSession());
    setBase(getApiBase());
  }, []);

  const logout = () => {
    clearSession();
    setSession(null);
    router.navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-50 glass border-b border-border/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="size-9 rounded-xl flex items-center justify-center"
               style={{ background: "var(--gradient-primary)" }}>
            <Car className="size-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            Smart<span className="gradient-text">Cab</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition">Home</Link>
          <Link to="/book" className="text-muted-foreground hover:text-foreground transition">Book</Link>
          <Link to="/my-rides" className="text-muted-foreground hover:text-foreground transition">My Rides</Link>
          <Link to="/driver" className="text-muted-foreground hover:text-foreground transition">Driver</Link>
          <Link to="/admin" className="text-muted-foreground hover:text-foreground transition">Admin</Link>
        </nav>

        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" title="API settings"><Settings className="size-4" /></Button>
            </DialogTrigger>
            <DialogContent className="glass">
              <DialogHeader>
                <DialogTitle>Backend API base URL</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">
                Point this UI at your locally-running Spring Boot server.
              </p>
              <div className="space-y-2">
                <Label>API base URL</Label>
                <Input value={base} onChange={(e) => setBase(e.target.value)}
                       placeholder="http://localhost:8080" />
              </div>
              <DialogFooter>
                <Button onClick={() => { setApiBase(base); window.location.reload(); }}>
                  Save
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {session ? (
            <>
              <span className="hidden sm:inline text-sm text-muted-foreground">
                {session.name} · {session.role}
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="size-4 mr-1" /> Logout
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm" style={{ background: "var(--gradient-primary)" }}
                      className="text-primary-foreground glow-primary">
                Sign in
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border/60 mt-20">
      <div className="container mx-auto px-4 py-10 text-sm text-muted-foreground flex flex-col md:flex-row justify-between gap-4">
        <div>© {new Date().getFullYear()} SmartCab — AI-Powered Ride Management.</div>
        <div className="flex gap-6">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <Link to="/book" className="hover:text-foreground">Book</Link>
          <Link to="/admin" className="hover:text-foreground">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
