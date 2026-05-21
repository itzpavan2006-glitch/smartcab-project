import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Navbar, Footer } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getSession } from "@/lib/api";
import { toast } from "sonner";
import { MapPin, Navigation, Sparkles, Loader2 } from "lucide-react";

export const Route = createFileRoute("/book")({
  component: BookPage,
  head: () => ({ meta: [{ title: "Book a ride - SmartCab" }] }),
});

declare global {
  interface Window {
    google?: any;
    smartCabGoogleMaps?: Promise<void>;
  }
}

function loadGoogleMaps(apiKey: string) {
  if (typeof window === "undefined") return Promise.reject(new Error("Browser unavailable"));
  if (window.google?.maps) return Promise.resolve();
  if (window.smartCabGoogleMaps) return window.smartCabGoogleMaps;

  window.smartCabGoogleMaps = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>("script[data-smartcab-google-maps]");
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("Google Maps failed to load")));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.smartcabGoogleMaps = "true";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google Maps failed to load"));
    document.head.appendChild(script);
  });

  return window.smartCabGoogleMaps;
}

type BengaluruPlace = {
  name: string;
  lat: number;
  lng: number;
  aliases?: string[];
};

const BENGALURU_PLACES: BengaluruPlace[] = [
  { name: "MG Road", lat: 12.9754, lng: 77.6068, aliases: ["mahatma gandhi road", "mg road bengaluru"] },
  { name: "Majestic", lat: 12.9767, lng: 77.5713, aliases: ["kempegowda bus station", "ksrtc bus stand"] },
  { name: "Kempegowda International Airport", lat: 13.1986, lng: 77.7066, aliases: ["airport", "bengaluru airport", "kia", "kempegowda airport"] },
  { name: "Banashankari", lat: 12.9255, lng: 77.5468, aliases: ["bsk", "banashankari 2nd stage", "banashankari 3rd stage"] },
  { name: "Konanakunte", lat: 12.8875, lng: 77.5692, aliases: ["konankunte", "konanakunte cross"] },
  { name: "Uttarahalli", lat: 12.9056, lng: 77.5457 },
  { name: "Vasanthapura", lat: 12.8957, lng: 77.5485, aliases: ["vasanthpura"] },
  { name: "Jayanagar", lat: 12.9250, lng: 77.5938 },
  { name: "JP Nagar", lat: 12.9063, lng: 77.5857, aliases: ["j p nagar", "jayaprakash nagar"] },
  { name: "BTM Layout", lat: 12.9166, lng: 77.6101, aliases: ["btm"] },
  { name: "Silk Board", lat: 12.9177, lng: 77.6237, aliases: ["central silk board"] },
  { name: "Koramangala", lat: 12.9352, lng: 77.6245 },
  { name: "Indiranagar", lat: 12.9784, lng: 77.6408 },
  { name: "Domlur", lat: 12.9608, lng: 77.6387 },
  { name: "Whitefield", lat: 12.9698, lng: 77.7500 },
  { name: "Marathahalli", lat: 12.9569, lng: 77.7011 },
  { name: "Bellandur", lat: 12.9304, lng: 77.6784 },
  { name: "Sarjapur Road", lat: 12.9116, lng: 77.6389, aliases: ["sarjapur"] },
  { name: "Electronic City", lat: 12.8452, lng: 77.6602, aliases: ["electronics city", "e city"] },
  { name: "HSR Layout", lat: 12.9121, lng: 77.6446, aliases: ["hsr"] },
  { name: "KR Puram", lat: 13.0075, lng: 77.6959, aliases: ["krishnarajapuram", "k r puram"] },
  { name: "Tin Factory", lat: 13.0009, lng: 77.6698 },
  { name: "Hebbal", lat: 13.0358, lng: 77.5970 },
  { name: "Yelahanka", lat: 13.1007, lng: 77.5963 },
  { name: "Jakkur", lat: 13.0785, lng: 77.6069 },
  { name: "Sahakara Nagar", lat: 13.0622, lng: 77.5871 },
  { name: "RT Nagar", lat: 13.0196, lng: 77.5968, aliases: ["r t nagar"] },
  { name: "Manyata Tech Park", lat: 13.0498, lng: 77.6200, aliases: ["manyata"] },
  { name: "Nagawara", lat: 13.0439, lng: 77.6243 },
  { name: "Hennur", lat: 13.0359, lng: 77.6431 },
  { name: "Kalyan Nagar", lat: 13.0280, lng: 77.6409 },
  { name: "Banaswadi", lat: 13.0142, lng: 77.6519 },
  { name: "Ramamurthy Nagar", lat: 13.0120, lng: 77.6778 },
  { name: "Malleshwaram", lat: 13.0031, lng: 77.5643, aliases: ["malleswaram"] },
  { name: "Rajajinagar", lat: 12.9915, lng: 77.5545 },
  { name: "Yeshwanthpur", lat: 13.0250, lng: 77.5340, aliases: ["yesvantpur", "yeshwanthpur railway station"] },
  { name: "Peenya", lat: 13.0329, lng: 77.5273 },
  { name: "Jalahalli", lat: 13.0528, lng: 77.5419 },
  { name: "Nagasandra", lat: 13.0480, lng: 77.5000 },
  { name: "Vijayanagar", lat: 12.9719, lng: 77.5372 },
  { name: "Basaveshwaranagar", lat: 12.9865, lng: 77.5439 },
  { name: "Nagarbhavi", lat: 12.9599, lng: 77.5083 },
  { name: "Kengeri", lat: 12.9177, lng: 77.4838 },
  { name: "Rajarajeshwari Nagar", lat: 12.9149, lng: 77.5206, aliases: ["rr nagar"] },
  { name: "Mysore Road", lat: 12.9460, lng: 77.5291 },
  { name: "Basavanagudi", lat: 12.9417, lng: 77.5755 },
  { name: "Gandhi Bazaar", lat: 12.9446, lng: 77.5704 },
  { name: "Lalbagh", lat: 12.9507, lng: 77.5848 },
  { name: "Shivajinagar", lat: 12.9857, lng: 77.6057 },
  { name: "Cunningham Road", lat: 12.9882, lng: 77.5940 },
  { name: "Vasanth Nagar", lat: 12.9890, lng: 77.5928 },
  { name: "Frazer Town", lat: 12.9989, lng: 77.6143 },
  { name: "Ulsoor", lat: 12.9817, lng: 77.6284 },
  { name: "Richmond Town", lat: 12.9662, lng: 77.6045 },
  { name: "Brigade Road", lat: 12.9705, lng: 77.6090 },
  { name: "Church Street", lat: 12.9753, lng: 77.6047 },
  { name: "Cubbon Park", lat: 12.9763, lng: 77.5929 },
  { name: "Kumaraswamy Layout", lat: 12.9081, lng: 77.5637 },
  { name: "Padmanabhanagar", lat: 12.9181, lng: 77.5577 },
  { name: "Girinagar", lat: 12.9420, lng: 77.5450 },
  { name: "Bommanahalli", lat: 12.9081, lng: 77.6239 },
  { name: "Begur", lat: 12.8788, lng: 77.6377 },
  { name: "Hulimavu", lat: 12.8789, lng: 77.6023 },
  { name: "Bannerghatta Road", lat: 12.8939, lng: 77.5987, aliases: ["bannerghatta"] },
  { name: "Arekere", lat: 12.8870, lng: 77.5968 },
  { name: "Yelachenahalli", lat: 12.8957, lng: 77.5704 },
  { name: "Kanakapura Road", lat: 12.8852, lng: 77.5520 },
  { name: "Kadubeesanahalli", lat: 12.9394, lng: 77.6955 },
  { name: "Mahadevapura", lat: 12.9910, lng: 77.6877 },
  { name: "Varthur", lat: 12.9389, lng: 77.7412 },
  { name: "Brookefield", lat: 12.9663, lng: 77.7185 },
  { name: "ITPL", lat: 12.9854, lng: 77.7373, aliases: ["international tech park"] },
  { name: "Doddanekundi", lat: 12.9764, lng: 77.6968 },
  { name: "CV Raman Nagar", lat: 12.9855, lng: 77.6649 },
  { name: "Old Airport Road", lat: 12.9582, lng: 77.6500 },
  { name: "HAL", lat: 12.9575, lng: 77.6687 },
  { name: "Hoodi", lat: 12.9914, lng: 77.7150 },
  { name: "Devanahalli", lat: 13.2437, lng: 77.7137 },
  { name: "Hoskote", lat: 13.0707, lng: 77.7981 },
];

function normalizePlace(value: string) {
  return value
    .toLowerCase()
    .replace(/\b(bengaluru|bangalore|blr|near|main road|road)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findBengaluruPlace(value: string) {
  const normalized = normalizePlace(value);
  if (!normalized) return undefined;
  return BENGALURU_PLACES.find((place) => {
    const names = [place.name, ...(place.aliases || [])].map(normalizePlace);
    return names.some((name) => name === normalized || name.includes(normalized) || normalized.includes(name));
  });
}

function estimateRoadKm(from: BengaluruPlace, to: BengaluruPlace) {
  const toRad = (n: number) => (n * Math.PI) / 180;
  const earthKm = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2;
  const straightKm = earthKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.max(1, Math.round((straightKm * 1.32 + 1.2) * 10) / 10);
}

function BookPage() {
  const router = useRouter();
  const session = typeof window !== "undefined" ? getSession() : null;
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<any>(null);
  const directionsRenderer = useRef<any>(null);

  const [pickup, setPickup] = useState("MG Road, Bengaluru");
  const [drop, setDrop] = useState("Kempegowda Intl. Airport");
  const [distance, setDistance] = useState(34);
  const [pickupLat, setPickupLat] = useState(12.9716);
  const [pickupLng, setPickupLng] = useState(77.5946);
  const [dropLat, setDropLat] = useState(13.1986);
  const [dropLng, setDropLng] = useState(77.7066);
  const [estimate, setEstimate] = useState<number | null>(null);
  const [hint, setHint] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);
  const [freeRoute, setFreeRoute] = useState<{ from: string; to: string } | null>(null);
  const [mapsKey, setMapsKey] = useState(() =>
    typeof window === "undefined" ? "" : window.localStorage.getItem("googleMapsApiKey") || ""
  );

  const detectLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation unsupported");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickupLat(pos.coords.latitude);
        setPickupLng(pos.coords.longitude);
        setPickup(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
        toast.success("Pickup location detected");
      },
      () => toast.error("Location permission denied")
    );
  };

  const fetchEstimate = async (routeDistance = distance) => {
    try {
      const fare = await api<{ estimatedFare: number }>(`/api/rides/ai/fare-estimate?distance=${routeDistance}`);
      setEstimate(fare.estimatedFare);
      const h = await api<{ hint: string }>(`/api/rides/ai/route-hint?dropLat=${dropLat}&dropLng=${dropLng}`);
      setHint(h.hint);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const renderRoute = (result: any) => {
    if (!mapRef.current || !window.google?.maps) return;

    if (!mapInstance.current) {
      mapInstance.current = new window.google.maps.Map(mapRef.current, {
        center: { lat: pickupLat, lng: pickupLng },
        zoom: 12,
        disableDefaultUI: true,
        zoomControl: true,
      });
    }

    if (!directionsRenderer.current) {
      directionsRenderer.current = new window.google.maps.DirectionsRenderer({
        map: mapInstance.current,
        suppressMarkers: false,
      });
    }

    directionsRenderer.current.setDirections(result);
  };

  const calculateFreeRoute = async (silent = false) => {
    const from = findBengaluruPlace(pickup);
    const to = findBengaluruPlace(drop);

    if (!from || !to) {
      setFreeRoute(null);
      if (!silent) {
        toast.error("Place not found in free Bengaluru list. Try area names like Banashankari, Konanakunte, MG Road, Whitefield, Airport.");
      }
      await fetchEstimate();
      return;
    }

    const routeKm = estimateRoadKm(from, to);
    setDistance(routeKm);
    setPickupLat(from.lat);
    setPickupLng(from.lng);
    setDropLat(to.lat);
    setDropLng(to.lng);
    setFreeRoute({ from: from.name, to: to.name });

    const fare = await api<{ estimatedFare: number }>(`/api/rides/ai/fare-estimate?distance=${routeKm}`);
    setEstimate(fare.estimatedFare);
    setHint(`Free Bengaluru estimate: ${routeKm.toFixed(1)} km from ${from.name} to ${to.name}`);
  };

  const calculateRoute = async () => {
    if (!mapsKey.trim()) {
      setRouteLoading(true);
      try {
        await calculateFreeRoute(false);
      } finally {
        setRouteLoading(false);
      }
      return;
    }
    if (!pickup.trim() || !drop.trim()) {
      toast.error("Enter pickup and drop locations");
      return;
    }

    setRouteLoading(true);
    try {
      await loadGoogleMaps(mapsKey.trim());
      const directionsService = new window.google.maps.DirectionsService();
      const result = await new Promise<any>((resolve, reject) => {
        directionsService.route(
          {
            origin: pickup,
            destination: drop,
            travelMode: window.google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: true,
          },
          (response: any, status: string) => {
            if (status === "OK" && response) resolve(response);
            else reject(new Error(`Route not found: ${status}`));
          }
        );
      });

      const fastestRoute = [...result.routes].sort((a: any, b: any) => {
        const aSeconds = a.legs?.[0]?.duration?.value ?? Number.MAX_SAFE_INTEGER;
        const bSeconds = b.legs?.[0]?.duration?.value ?? Number.MAX_SAFE_INTEGER;
        return aSeconds - bSeconds;
      })[0];
      result.routes = [fastestRoute];

      const leg = fastestRoute.legs[0];
      const routeKm = Math.round((leg.distance.value / 1000) * 10) / 10;
      setDistance(routeKm);
      setPickupLat(Number(leg.start_location.lat().toFixed(6)));
      setPickupLng(Number(leg.start_location.lng().toFixed(6)));
      setDropLat(Number(leg.end_location.lat().toFixed(6)));
      setDropLng(Number(leg.end_location.lng().toFixed(6)));

      const fare = await api<{ estimatedFare: number }>(`/api/rides/ai/fare-estimate?distance=${routeKm}`);
      setEstimate(fare.estimatedFare);
      setHint(`${leg.duration.text} fastest route, ${leg.distance.text}${fastestRoute.summary ? ` via ${fastestRoute.summary}` : ""}`);
      setFreeRoute(null);
      renderRoute(result);
    } catch (e: any) {
      toast.error(e.message || "Could not calculate route");
    } finally {
      setRouteLoading(false);
    }
  };

  useEffect(() => {
    fetchEstimate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapsKey.trim()) return;
    window.localStorage.setItem("googleMapsApiKey", mapsKey.trim());
    loadGoogleMaps(mapsKey.trim()).catch((e: Error) => toast.error(e.message));
  }, [mapsKey]);

  useEffect(() => {
    if (!pickup.trim() || !drop.trim()) return;
    const timer = window.setTimeout(() => {
      if (mapsKey.trim()) {
        calculateRoute();
      } else {
        calculateFreeRoute(true);
      }
    }, 900);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickup, drop, mapsKey]);

  const book = async () => {
    if (!session) {
      toast.error("Please sign in first");
      router.navigate({ to: "/login" });
      return;
    }
    setLoading(true);
    try {
      const ride = await api("/api/rides/book", {
        method: "POST",
        body: JSON.stringify({
          customerId: session.userId,
          customerName: session.name,
          pickup,
          dropLocation: drop,
          pickupLat,
          pickupLng,
          dropLat,
          dropLng,
          distance,
        }),
      });
      toast.success(`Ride booked! ID #${(ride as any).id}`);
      router.navigate({ to: "/my-rides" });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-10 grid lg:grid-cols-5 gap-6">
        <Card className="glass p-6 lg:col-span-3 space-y-4">
          <h1 className="text-3xl font-bold">Book a cab</h1>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Pickup location</Label>
              <div className="flex gap-2">
                <Input list="bengaluru-places" value={pickup} onChange={(e) => setPickup(e.target.value)} />
                <Button variant="outline" size="icon" onClick={detectLocation} title="Detect location">
                  <Navigation className="size-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label>Drop location</Label>
              <Input list="bengaluru-places" value={drop} onChange={(e) => setDrop(e.target.value)} />
            </div>
            <datalist id="bengaluru-places">
              {BENGALURU_PLACES.map((place) => (
                <option key={place.name} value={place.name} />
              ))}
            </datalist>
            <div>
              <Label>Pickup lat / lng</Label>
              <div className="flex gap-2">
                <Input type="number" value={pickupLat} onChange={(e) => setPickupLat(+e.target.value)} />
                <Input type="number" value={pickupLng} onChange={(e) => setPickupLng(+e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Drop lat / lng</Label>
              <div className="flex gap-2">
                <Input type="number" value={dropLat} onChange={(e) => setDropLat(+e.target.value)} />
                <Input type="number" value={dropLng} onChange={(e) => setDropLng(+e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Distance (km)</Label>
              <Input type="number" value={distance} onChange={(e) => setDistance(+e.target.value)} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={calculateRoute} disabled={routeLoading}>
              {routeLoading ? <Loader2 className="size-4 mr-1 animate-spin" /> : <Sparkles className="size-4 mr-1" />}
              Re-estimate
            </Button>
            <Button
              onClick={book}
              disabled={loading}
              className="text-primary-foreground glow-primary"
              style={{ background: "var(--gradient-primary)" }}
            >
              {loading ? <Loader2 className="size-4 mr-1 animate-spin" /> : <MapPin className="size-4 mr-1" />}
              Confirm booking
            </Button>
          </div>
        </Card>

        <Card className="glass p-6 lg:col-span-2 space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Sparkles className="size-4 text-primary" /> AI insights
          </h2>
          <div className="rounded-xl bg-secondary/40 border border-border/60 p-4">
            <div className="text-xs text-muted-foreground">Estimated fare</div>
            <div className="text-4xl font-bold gradient-text">
              Rs.{estimate?.toFixed(2) ?? "--"}
            </div>
            <div className="text-xs text-muted-foreground mt-1">Distance x dynamic rate x peak factor</div>
          </div>
          <div className="rounded-xl bg-secondary/40 border border-border/60 p-4 text-sm">
            <div className="text-muted-foreground mb-1">Route hint</div>
            <div>{hint || "--"}</div>
          </div>
          <div className="rounded-xl bg-secondary/40 border border-border/60 p-4 text-sm space-y-2">
            <div>
              <Label>Google Maps key (optional)</Label>
              <Input
                type="password"
                value={mapsKey}
                onChange={(e) => setMapsKey(e.target.value)}
                placeholder="Leave empty for free Bengaluru estimate"
              />
            </div>
            <div
              ref={mapRef}
              className="aspect-video rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 grid place-items-center text-muted-foreground overflow-hidden"
            >
              {!mapsKey && (
                <div className="px-4 text-center">
                  <div className="font-medium text-foreground">Free Bengaluru route</div>
                  <div>{freeRoute ? `${freeRoute.from} to ${freeRoute.to}` : "Type pickup and drop area names"}</div>
                </div>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              Free mode supports Bengaluru areas and estimates road distance without any paid API.
            </div>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
