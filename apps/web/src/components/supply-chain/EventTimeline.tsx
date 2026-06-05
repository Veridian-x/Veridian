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
    <div className="space-y-1">
      {sorted.map((event, idx) => (
        <div key={event.id} className="relative flex gap-4 pb-6 last:pb-0">
          {/* connector line */}
          {idx < sorted.length - 1 && (
            <div className="absolute left-5 top-10 bottom-0 w-px bg-gradient-to-b from-brand-500/40 to-transparent" />
          )}

          {/* icon node */}
          <div className="relative z-10 flex-shrink-0 w-10 h-10 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-lg shadow-lg">
            {eventIcon(event.eventType)}
          </div>

          {/* content */}
          <div className="flex-1 min-w-0 bg-gray-800/50 rounded-lg border border-gray-700/50 p-4 hover:border-gray-600 transition-colors">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-white text-sm">{event.eventType.replace("_", " ")}</span>
                <Badge variant={event.verified ? "verified" : "pending"}>
                  {event.verified ? (
                    <><CheckCircle2 className="w-3 h-3" /> Verified</>
                  ) : (
                    <><Clock className="w-3 h-3" /> Pending</>
                  )}
                </Badge>
              </div>
              <span className="text-xs text-gray-500">{formatTimestamp(event.timestamp)}</span>
            </div>

            <div className="mt-2 space-y-1">
              <p className="text-sm text-gray-400">
                <span className="text-gray-500">Actor: </span>
                <span className="font-mono text-xs text-gray-300">{event.actorPublicKey.slice(0, 8)}...{event.actorPublicKey.slice(-8)}</span>
                {event.actor && <span className="ml-1 text-gray-400">({event.actor})</span>}
              </p>
              <p className="text-sm text-gray-400">
                <span className="text-gray-500">Location: </span>
                {event.location.city}, {event.location.country}
              </p>
            </div>

            {Object.keys(event.metadata).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.entries(event.metadata).map(([k, v]) => (
                  <span key={k} className="text-xs bg-gray-700/60 text-gray-300 px-2 py-0.5 rounded-full">
                    {k}: {v}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex items-center gap-1">
              <span className="text-xs text-gray-600 font-mono">{event.txHash.slice(0, 16)}...</span>
              <a
                href={explorerUrl(event.txHash, network)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-400 hover:text-brand-300 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
