import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Navbar, Footer } from "@/components/Shell";
import { Card } from "@/components/ui/card";
import { api, getSession } from "@/lib/api";
import { toast } from "sonner";
import {
  Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Users, Car, Route as RouteIcon, IndianRupee } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminDash,
  head: () => ({ meta: [{ title: "Admin dashboard — SmartCab" }] }),
});

type Stats = {
  totalCustomers: number; totalDrivers: number; totalRides: number;
  completedRides: number; cancelledRides: number; totalRevenue: number;
  ridesByStatus: Record<string, number>;
  revenueByDay: Record<string, number>;
};

const colors = ["#5fe3b1", "#a78bfa", "#7dd3fc", "#fbbf24", "#fb7185", "#94a3b8"];

function AdminDash() {
  const session = typeof window !== "undefined" ? getSession() : null;
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    (async () => {
      try { setS(await api("/api/admin/dashboard")); }
      catch (e: any) { toast.error(e.message); }
    })();
  }, []);

  const statusData = s ? Object.entries(s.ridesByStatus).map(([name, value]) => ({ name, value })) : [];
  const revenueData = s ? Object.entries(s.revenueByDay).sort().map(([day, revenue]) => ({ day, revenue })) : [];

  if (!session || session.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 container mx-auto px-4 py-16">
          <Card className="glass p-8 text-center">
            Sign in as <code className="px-1 rounded bg-secondary">admin@cab.io / admin123</code> to access analytics.
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-10 space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Admin dashboard</h1>
          <p className="text-muted-foreground">Real-time view of the SmartCab network.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Users} label="Customers" value={s?.totalCustomers} />
          <StatCard icon={Car} label="Drivers" value={s?.totalDrivers} />
          <StatCard icon={RouteIcon} label="Total rides" value={s?.totalRides} />
          <StatCard icon={IndianRupee} label="Revenue" value={s ? `₹${s.totalRevenue.toFixed(0)}` : "—"} />
        </div>

        <div className="grid lg:grid-cols-3 gap-4">
          <Card className="glass p-5 lg:col-span-2">
            <h2 className="font-semibold mb-3">Revenue (last days)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid stroke="#ffffff14" strokeDasharray="3 3" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip contentStyle={{ background: "#1c2030", border: "1px solid #ffffff20" }} />
                  <Line type="monotone" dataKey="revenue" stroke="#5fe3b1" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="glass p-5">
            <h2 className="font-semibold mb-3">Rides by status</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80}>
                    {statusData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                  </Pie>
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: "#1c2030", border: "1px solid #ffffff20" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="glass p-5">
          <h2 className="font-semibold mb-3">Status counts</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid stroke="#ffffff14" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ background: "#1c2030", border: "1px solid #ffffff20" }} />
                <Bar dataKey="value" fill="#a78bfa" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: any }) {
  return (
    <Card className="glass p-5">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-lg grid place-items-center" style={{ background: "var(--gradient-primary)" }}>
          <Icon className="size-5 text-primary-foreground" />
        </div>
        <div>
          <div className="text-2xl font-bold">{value ?? "—"}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </div>
    </Card>
  );
}
