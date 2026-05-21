import { createFileRoute, Link } from "@tanstack/react-router";
import { Brain, Car, Gauge, MapPin, ShieldCheck, Sparkles, Star, TrendingUp } from "lucide-react";

import { Footer, Navbar } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [
      { title: "SmartCab — AI-Powered Cab Booking & Ride Management" },
      {
        name: "description",
        content:
          "Book rides in seconds. AI-assigned drivers, real-time fare prediction, fraud detection and a beautiful analytics dashboard.",
      },
    ],
  }),
});

const features = [
  {
    icon: Brain,
    title: "AI Driver Assignment",
    desc: "Nearest available driver weighted by rating and history.",
  },
  {
    icon: Sparkles,
    title: "Dynamic Fare Prediction",
    desc: "Peak hours, demand & distance modelled in milliseconds.",
  },
  {
    icon: MapPin,
    title: "Route Optimization",
    desc: "Traffic-aware routes to get there faster.",
  },
  {
    icon: ShieldCheck,
    title: "Fraud Detection",
    desc: "Anomaly checks on every fare and booking pattern.",
  },
  {
    icon: Gauge,
    title: "Driver Performance",
    desc: "Live availability, ratings and earnings dashboard.",
  },
  {
    icon: TrendingUp,
    title: "Revenue Analytics",
    desc: "Daily revenue, ride trends and cancellation insights.",
  },
];

const liveStats = [
  { k: "Drivers", v: "1,284" },
  { k: "Avg ETA", v: "3m 12s" },
  { k: "Cities", v: "42" },
];

const overviewStats = [
  { k: "Rides booked", v: "12,480" },
  { k: "Active drivers", v: "1,284" },
  { k: "Avg rating", v: "4.92★" },
  { k: "AI uptime", v: "99.99%" },
];

function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div
            className="absolute inset-0 -z-10"
            style={{ background: "var(--gradient-hero)" }}
          />

          <div className="container mx-auto grid items-center gap-10 px-4 py-24 md:py-32 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-border/60 glass px-3 py-1 text-xs">
                <Sparkles className="size-3 text-primary" /> Powered by AI · Spring Boot + React
              </span>

              <h1 className="text-5xl font-bold leading-[1.05] md:text-7xl">
                The smartest way to <span className="gradient-text">move your city</span>.
              </h1>

              <p className="max-w-2xl text-lg text-muted-foreground">
                A full-stack cab platform that uses AI for driver assignment, fare prediction,
                route optimisation and anomaly detection — wrapped in a beautiful, real-time UI.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link to="/book">
                  <Button
                    size="lg"
                    className="text-primary-foreground glow-primary"
                    style={{ background: "var(--gradient-primary)" }}
                  >
                    Book a ride
                  </Button>
                </Link>

                <Link to="/admin">
                  <Button size="lg" variant="outline">
                    View admin dashboard
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Star className="size-4 text-primary" /> 4.9 driver rating
                </div>
                <div className="flex items-center gap-2">
                  <Car className="size-4 text-primary" /> 12k+ rides
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <Card className="glass space-y-5 p-6 glow-primary">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Live network</span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    online
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {liveStats.map((stat) => (
                    <div
                      key={stat.k}
                      className="rounded-xl border border-border/60 bg-secondary/40 p-3"
                    >
                      <div className="text-2xl font-semibold">{stat.v}</div>
                      <div className="text-xs text-muted-foreground">{stat.k}</div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-border/60 bg-secondary/30 p-4">
                  <div className="mb-2 text-xs text-muted-foreground">AI fare prediction</div>
                  <div className="flex h-16 items-end gap-1.5">
                    {[12, 18, 22, 28, 24, 30, 38, 34, 42, 38, 46, 50].map((height, index) => (
                      <div
                        key={index}
                        className="flex-1 rounded-sm"
                        style={{
                          height: `${height * 2}%`,
                          background: "var(--gradient-primary)",
                          opacity: 0.6 + index * 0.03,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section className="container mx-auto grid grid-cols-2 gap-4 px-4 py-12 md:grid-cols-4">
          {overviewStats.map((stat) => (
            <Card key={stat.k} className="glass p-6">
              <div className="text-3xl font-bold gradient-text">{stat.v}</div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.k}</div>
            </Card>
          ))}
        </section>

        <section className="container mx-auto px-4 py-20">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-4xl font-bold md:text-5xl">An AI co-pilot for every ride.</h2>
            <p className="mt-3 text-muted-foreground">
              Six AI-oriented modules ship with the platform — each one a Spring Boot service
              you can swap with your own ML model.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="glass p-6 transition hover:translate-y-[-2px]">
                <div
                  className="mb-4 flex size-10 items-center justify-center rounded-lg"
                  style={{ background: "var(--gradient-accent)" }}
                >
                  <feature.icon className="size-5 text-accent-foreground" />
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 pb-24">
          <Card className="mx-auto max-w-3xl p-10 text-center glass">
            <p className="text-2xl font-medium leading-relaxed">
              "Switched from our legacy dispatcher to SmartCab — average pickup time dropped from
              7 minutes to under 3. The AI assignment just works."
            </p>
            <div className="mt-6 text-sm text-muted-foreground">
              — Priya Nair, Ops Lead, Velocity Cabs
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
}
