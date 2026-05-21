import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { Footer, Navbar } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveSession, type AuthUser } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Sign in — SmartCab" }],
  }),
});

type LoginRole = "CUSTOMER" | "DRIVER" | "ADMIN";
type RegisterRole = Exclude<LoginRole, "ADMIN">;

type DemoLogin = {
  email: string;
  password: string;
  user: AuthUser;
  redirectTo: "/admin" | "/driver" | "/book";
  successMessage: string;
};

const demoLogins: Record<LoginRole, DemoLogin> = {
  ADMIN: {
    email: "admin@cab.io",
    password: "admin123",
    user: {
      token: "admin-demo-token",
      userId: 1,
      name: "Admin",
      role: "ADMIN",
    },
    redirectTo: "/admin",
    successMessage: "Welcome Admin",
  },
  DRIVER: {
    email: "driver@cab.io",
    password: "driver123",
    user: {
      token: "driver-demo-token",
      userId: 1,
      name: "Ramesh",
      role: "DRIVER",
    },
    redirectTo: "/driver",
    successMessage: "Welcome Driver",
  },
  CUSTOMER: {
    email: "user@cab.io",
    password: "user123",
    user: {
      token: "customer-demo-token",
      userId: 1,
      name: "Pavan",
      role: "CUSTOMER",
    },
    redirectTo: "/book",
    successMessage: "Welcome Customer",
  },
};

const registerRoleOptions: RegisterRole[] = ["CUSTOMER", "DRIVER"];

function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState("login");
  const [lEmail, setLEmail] = useState("");
  const [lPass, setLPass] = useState("");
  const [lRole, setLRole] = useState<LoginRole>("CUSTOMER");
  const [r, setR] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "CUSTOMER" as RegisterRole,
    vehicle: "",
    plate: "",
  });

  const onLogin = () => {
    const selected = demoLogins[lRole];

    if (lEmail !== selected.email || lPass !== selected.password) {
      toast.error("Invalid credentials");
      return;
    }

    saveSession(selected.user);
    toast.success(selected.successMessage);
    router.navigate({ to: selected.redirectTo });
  };

  const onRegister = () => {
    toast.success("Demo register successful");
    router.navigate({ to: "/book" });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 container mx-auto grid items-center gap-10 px-4 py-16 lg:grid-cols-2">
        <div className="space-y-5">
          <h1 className="text-5xl font-bold">
            Get going in <span className="gradient-text">seconds</span>.
          </h1>

          <p className="text-muted-foreground">
            Sign in as a customer to book rides, as a driver to accept rides,
            or as the administrator to monitor the network.
          </p>

          <p className="text-sm">
            Admin Demo:
            <code className="ml-1 rounded bg-secondary px-1">
              admin@cab.io / admin123
            </code>
          </p>

          <Link
            to="/"
            className="text-sm text-primary underline-offset-4 hover:underline"
          >
            ← Back to home
          </Link>
        </div>

        <Card className="glass p-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4 grid w-full grid-cols-2">
              <TabsTrigger value="login">Sign in</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-3">
              <div>
                <Label>Role</Label>
                <Select value={lRole} onValueChange={(value) => setLRole(value as LoginRole)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CUSTOMER">Customer</SelectItem>
                    <SelectItem value="DRIVER">Driver</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Email</Label>
                <Input
                  value={lEmail}
                  onChange={(e) => setLEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={lPass}
                  onChange={(e) => setLPass(e.target.value)}
                />
              </div>

              <Button
                className="w-full text-primary-foreground glow-primary"
                style={{ background: "var(--gradient-primary)" }}
                onClick={onLogin}
              >
                Sign in
              </Button>
            </TabsContent>

            <TabsContent value="register" className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Role</Label>
                  <Select
                    value={r.role}
                    onValueChange={(value) =>
                      setR((current) => ({
                        ...current,
                        role: value as RegisterRole,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {registerRoleOptions.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role === "CUSTOMER" ? "Customer" : "Driver"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Full name</Label>
                  <Input
                    value={r.name}
                    onChange={(e) =>
                      setR((current) => ({
                        ...current,
                        name: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Email</Label>
                  <Input
                    value={r.email}
                    onChange={(e) =>
                      setR((current) => ({
                        ...current,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Phone</Label>
                  <Input
                    value={r.phone}
                    onChange={(e) =>
                      setR((current) => ({
                        ...current,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={r.password}
                  onChange={(e) =>
                    setR((current) => ({
                      ...current,
                      password: e.target.value,
                    }))
                  }
                />
              </div>

              {r.role === "DRIVER" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Vehicle</Label>
                    <Input
                      placeholder="Toyota Etios"
                      value={r.vehicle}
                      onChange={(e) =>
                        setR((current) => ({
                          ...current,
                          vehicle: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Plate</Label>
                    <Input
                      placeholder="MH 12 AB 1234"
                      value={r.plate}
                      onChange={(e) =>
                        setR((current) => ({
                          ...current,
                          plate: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>
              )}

              <Button
                className="w-full text-primary-foreground glow-primary"
                style={{ background: "var(--gradient-primary)" }}
                onClick={onRegister}
              >
                Create account
              </Button>
            </TabsContent>
          </Tabs>
        </Card>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;
