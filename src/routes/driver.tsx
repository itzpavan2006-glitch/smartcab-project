import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar, Footer } from "@/components/Shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { api, getSession } from "@/lib/api";
import { toast } from "sonner";
import { StatusBadge } from "@/components/StatusBadge";
import { Car, Wallet, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/driver")({
  component: DriverPanel,
  head: () => ({ meta: [{ title: "Driver panel — SmartCab" }] }),
});

type Ride = { id: number; pickup: string; dropLocation: string; status: string; fare?: number; distance?: number };
type Driver = { id: number; name: string; status: string; availability: boolean; rating: number };

function DriverPanel() {
  const session = typeof window !== "undefined" ? getSession() : null;
  const [driver, setDriver] = useState<Driver | null>(null);
  const [rides, setRides] = useState<Ride[]>([]);

  const load = async () => {
    if (!session || session.role !== "DRIVER") return;
    try {
      setDriver(await api(`/api/drivers/${session.userId}`));
      setRides(await api(`/api/rides/driver/${session.userId}`));
    } catch (e: any) { toast.error(e.message); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const toggle = async (v: boolean) => {
    if (!session) return;
    try { await api(`/api/drivers/${session.userId}/availability?available=${v}`, { method: "PATCH" }); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  const updateStatus = async (id: number, status: string) => {
    try { await api(`/api/rides/status/${id}?status=${status}`, { method: "PUT" }); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  const earnings = rides.filter(r => r.status === "COMPLETED").reduce((a, r) => a + (r.fare || 0), 0);
  const completed = rides.filter(r => r.status === "COMPLETED").length;

  if (!session || session.role !== "DRIVER") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-16">
          <Card className="glass p-8 text-center">Sign in as a driver to access this panel.</Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Hi {driver?.name || session.name}</h1>
            <p className="text-muted-foreground">Manage your shift and trips.</p>
          </div>
          <Card className="glass px-5 py-3 flex items-center gap-4">
            <span className="text-sm">Availability</span>
            <Switch checked={!!driver?.availability} onCheckedChange={toggle} />
            <StatusBadge status={driver?.status} />
          </Card>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card className="glass p-5">
            <div className="flex items-center gap-3"><Wallet className="size-5 text-primary" />
              <div><div className="text-2xl font-bold">₹{earnings.toFixed(2)}</div>
                <div className="text-xs text-muted-foreground">Lifetime earnings</div></div></div>
          </Card>
          <Card className="glass p-5">
            <div className="flex items-center gap-3"><Car className="size-5 text-primary" />
              <div><div className="text-2xl font-bold">{completed}</div>
                <div className="text-xs text-muted-foreground">Completed rides</div></div></div>
          </Card>
          <Card className="glass p-5">
            <div className="flex items-center gap-3"><TrendingUp className="size-5 text-primary" />
              <div><div className="text-2xl font-bold">{driver?.rating?.toFixed(2) || "—"}★</div>
                <div className="text-xs text-muted-foreground">Average rating</div></div></div>
          </Card>
        </div>

        <Card className="glass p-5">
          <h2 className="font-semibold mb-3">Your trips</h2>
          <div className="space-y-2">
            {rides.length === 0 && <p className="text-muted-foreground text-sm">No rides assigned yet.</p>}
            {rides.map((r) => (
              <div key={r.id} className="flex flex-col md:flex-row md:items-center gap-3 rounded-lg border border-border/60 p-4 bg-secondary/30">
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    #{r.id} <StatusBadge status={r.status} />
                  </div>
                  <div className="font-medium">{r.pickup} → {r.dropLocation}</div>
                  <div className="text-sm text-muted-foreground">{r.distance?.toFixed(1)} km · ₹{r.fare?.toFixed(2)}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {r.status === "PENDING" && <Button size="sm" onClick={() => updateStatus(r.id, "ACCEPTED")}>Accept</Button>}
                  {r.status === "ACCEPTED" && <Button size="sm" onClick={() => updateStatus(r.id, "DRIVER_ARRIVING")}>Heading there</Button>}
                  {r.status === "DRIVER_ARRIVING" && <Button size="sm" onClick={() => updateStatus(r.id, "ONGOING")}>Start trip</Button>}
                  {r.status === "ONGOING" && <Button size="sm" onClick={() => updateStatus(r.id, "COMPLETED")}>End trip</Button>}
                  {["PENDING","ACCEPTED","DRIVER_ARRIVING"].includes(r.status) &&
                    <Button size="sm" variant="outline" onClick={() => updateStatus(r.id, "CANCELLED")}>Cancel</Button>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
