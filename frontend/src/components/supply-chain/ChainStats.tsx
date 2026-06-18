"use client";

import { Package, Activity, ShieldCheck, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ChainStats } from "@/types";

const STAT_CONFIG = [
  { key: "totalProducts" as const, label: "Total Products", icon: Package, color: "text-brand-300", bg: "from-brand-500/20 to-brand-500/0" },
  { key: "activeTracking" as const, label: "Active Tracking", icon: Activity, color: "text-accent-cyan", bg: "from-cyan-500/20 to-cyan-500/0" },
  { key: "verifiedEvents" as const, label: "Verified Events", icon: ShieldCheck, color: "text-violet-300", bg: "from-violet-500/20 to-violet-500/0" },
  { key: "registeredActors" as const, label: "Registered Actors", icon: Users, color: "text-amber-300", bg: "from-amber-500/20 to-amber-500/0" },
] as const;

export function ChainStatsGrid({ stats, loading }: { stats: ChainStats; loading?: boolean }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CONFIG.map(({ key, label, icon: Icon, color, bg }) => (
        <Card key={key} hover className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${bg} border border-white/5 flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${color}`} strokeWidth={2} />
          </div>
          <div className="min-w-0">
            {loading ? (
              <div className="h-8 w-16 rounded-lg shimmer" />
            ) : (
              <p className="text-2xl font-bold text-white tabular-nums tracking-tight">
                {stats[key].toLocaleString()}
              </p>
            )}
            <p className="text-xs text-gray-500 truncate mt-0.5">{label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
