"use client";

import { formatTimestamp, eventIcon, explorerUrl } from "@/lib/utils";
import type { SupplyChainEvent } from "@/types";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, CheckCircle2, Clock } from "lucide-react";

interface EventTimelineProps {
  events: SupplyChainEvent[];
  network?: string;
}

export function EventTimeline({ events, network = "testnet" }: EventTimelineProps) {
  const sorted = [...events].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="relative">
      {sorted.map((event, idx) => (
        <div key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
          {/* connector line */}
          {idx < sorted.length - 1 && (
            <div className="absolute left-[1.4rem] top-12 bottom-0 w-px bg-gradient-to-b from-brand-500/50 via-white/10 to-transparent" />
          )}

          {/* icon node */}
          <div className="relative z-10 flex-shrink-0 w-11 h-11 rounded-full glass border border-white/10 flex items-center justify-center text-lg shadow-glow-sm">
            {eventIcon(event.eventType)}
          </div>

          {/* content */}
          <div className="flex-1 min-w-0 glass rounded-2xl p-4 transition-all duration-300 hover:border-white/[0.14]">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-sm">{event.eventType.replace(/_/g, " ")}</span>
                <Badge variant={event.verified ? "verified" : "pending"}>
                  {event.verified ? (
                    <>
                      <CheckCircle2 className="w-3 h-3" /> Verified
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3" /> Pending
                    </>
                  )}
                </Badge>
              </div>
              <span className="text-xs text-gray-500">{formatTimestamp(event.timestamp)}</span>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-sm text-gray-400">
                <span className="text-gray-600">Actor </span>
                <span className="font-mono text-xs text-gray-300">
                  {event.actorPublicKey ? `${event.actorPublicKey.slice(0, 8)}…${event.actorPublicKey.slice(-8)}` : "—"}
                </span>
                {event.actor && <span className="ml-1 text-gray-500">({event.actor})</span>}
              </p>
              <p className="text-sm text-gray-400">
                <span className="text-gray-600">Location </span>
                {event.location.city}, {event.location.country}
              </p>
            </div>

            {Object.keys(event.metadata).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Object.entries(event.metadata).map(([k, v]) => (
                  <span key={k} className="text-xs bg-white/5 border border-white/5 text-gray-300 px-2 py-0.5 rounded-full">
                    <span className="text-gray-500">{k}:</span> {v}
                  </span>
                ))}
              </div>
            )}

            {event.txHash && (
              <div className="mt-3 flex items-center gap-1.5">
                <span className="text-xs text-gray-600 font-mono">{event.txHash.slice(0, 16)}…</span>
                <a
                  href={explorerUrl(event.txHash, network)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-400 hover:text-brand-300 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
