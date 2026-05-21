import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar, Footer } from "@/components/Shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api, getSession } from "@/lib/api";
import { toast } from "sonner";
import { StatusBadge } from "@/components/StatusBadge";
import { Star } from "lucide-react";

export const Route = createFileRoute("/my-rides")({
  component: MyRides,
  head: () => ({ meta: [{ title: "My rides — SmartCab" }] }),
});

type Ride = {
  id: number; pickup: string; dropLocation: string;
  distance?: number; fare?: number; status: string;
  bookedAt?: string; rating?: number; driverId?: number;
};

function MyRides() {
  const [rides, setRides] = useState<Ride[]>([]);
  const session = typeof window !== "undefined" ? getSession() : null;

  const load = async () => {
    if (!session) return;
    try { setRides(await api(`/api/rides/customer/${session.userId}`)); }
    catch (e: any) { toast.error(e.message); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const cancel = async (id: number) => {
    try { await api(`/api/rides/status/${id}?status=CANCELLED`, { method: "PUT" }); toast.success("Cancelled"); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  const rate = async (id: number, r: number) => {
    try { await api(`/api/rides/rate/${id}?rating=${r}`, { method: "PUT" }); toast.success("Thanks for rating!"); load(); }
    catch (e: any) { toast.error(e.message); }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-10 space-y-4">
        <h1 className="text-3xl font-bold">My rides</h1>
        {!session && <p className="text-muted-foreground">Please sign in to see your ride history.</p>}
        {session && rides.length === 0 && <p className="text-muted-foreground">No rides yet.</p>}

        <div className="grid gap-3">
          {rides.map((r) => (
            <Card key={r.id} className="glass p-5 flex flex-col md:flex-row md:items-center gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm text-muted-foreground">#{r.id}</span>
                  <StatusBadge status={r.status} />
                  {r.driverId && <span className="text-xs text-muted-foreground">Driver #{r.driverId}</span>}
                </div>
                <div className="font-medium">{r.pickup} → {r.dropLocation}</div>
                <div className="text-sm text-muted-foreground">
                  {r.distance?.toFixed(1)} km · ₹{r.fare?.toFixed(2)} · {r.bookedAt?.slice(0, 19).replace("T", " ")}
                </div>
              </div>
              <div className="flex gap-2">
                {r.status === "COMPLETED" && !r.rating && (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} onClick={() => rate(r.id, n)}
                              className="p-1 text-muted-foreground hover:text-primary">
                        <Star className="size-4" />
                      </button>
                    ))}
                  </div>
                )}
                {r.status === "COMPLETED" && r.rating && (
                  <span className="flex items-center gap-1 text-primary text-sm">
                    {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="size-4 fill-current" />)}
                  </span>
                )}
                {["PENDING", "ACCEPTED"].includes(r.status) && (
                  <Button variant="outline" size="sm" onClick={() => cancel(r.id)}>Cancel</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
