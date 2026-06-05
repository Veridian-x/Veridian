"use client";

import { Package, Activity, ShieldCheck, Users } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ChainStats } from "@/types";

const STAT_CONFIG = [
  { key: "totalProducts" as const,    label: "Total Products",     icon: Package,      color: "text-blue-400",  bg: "bg-blue-400/10"  },
  { key: "activeTracking" as const,   label: "Active Tracking",    icon: Activity,     color: "text-brand-400", bg: "bg-brand-400/10" },
  { key: "verifiedEvents" as const,   label: "Verified Events",    icon: ShieldCheck,  color: "text-purple-400",bg: "bg-purple-400/10"},
  { key: "registeredActors" as const, label: "Registered Actors",  icon: Users,        color: "text-orange-400",bg: "bg-orange-400/10"},
] as const;

export function ChainStatsGrid({ stats }: { stats: ChainStats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {STAT_CONFIG.map(({ key, label, icon: Icon, color, bg }) => (
        <Card key={key} glow className="flex items-center gap-4">
          <div className={`w-11 h-11 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-5 h-5 ${color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold text-white tabular-nums">{stats[key].toLocaleString()}</p>
            <p className="text-xs text-gray-500 truncate">{label}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}
