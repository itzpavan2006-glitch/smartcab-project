import { cn } from "@/lib/utils";

const palette: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-300 border-yellow-500/30",
  ACCEPTED: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  DRIVER_ARRIVING: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  ONGOING: "bg-violet-500/15 text-violet-300 border-violet-500/30",
  COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CANCELLED: "bg-red-500/15 text-red-300 border-red-500/30",
  AVAILABLE: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  BUSY: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  OFFLINE: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

export function StatusBadge({ status }: { status?: string }) {
  const s = status || "UNKNOWN";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        palette[s] || "bg-muted text-muted-foreground border-border"
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {s.replaceAll("_", " ")}
    </span>
  );
}
