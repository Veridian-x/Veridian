"use client";

import { useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useRecordEvent } from "@/hooks/useProduct";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Activity } from "lucide-react";
import type { EventType } from "@/types";

const EVENT_TYPES: EventType[] = [
  "MANUFACTURE","QUALITY_CHECK","PACKAGE","SHIP","RECEIVE","INSPECT","DELIVER","RECALL","CERTIFY"
];

export default function AdminPage() {
  const { connected, publicKey } = useWallet();
  const { mutateAsync, isPending, isSuccess, isError, error } = useRecordEvent();

  const [productId, setProductId] = useState("");
  const [eventType, setEventType] = useState<EventType>("SHIP");
  const [city,    setCity]    = useState("");
  const [country, setCountry] = useState("");
  const [lat,     setLat]     = useState("");
  const [lng,     setLng]     = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await mutateAsync({
      productId,
      event: {
        eventType,
        actorPublicKey: publicKey ?? "",
        location: { lat: parseFloat(lat), lng: parseFloat(lng), city, country, countryCode: "" },
        metadata: {},
      },
    });
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2.5 tracking-tight">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500/20 to-brand-500/0 border border-brand-500/20 flex items-center justify-center">
            <Activity className="w-5 h-5 text-brand-300" />
          </span>
          Admin Panel
        </h1>
        <p className="text-gray-500 text-sm mt-1.5">Record supply-chain events on-chain.</p>
      </div>

      {!connected && (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] text-amber-300 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          Connect your Freighter wallet to sign events.
        </div>
      )}

      {connected && (
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <div className="w-2 h-2 rounded-full bg-brand-400 shadow-glow-sm animate-glow-pulse" />
          <span className="font-mono text-xs">{publicKey?.slice(0, 8)}…{publicKey?.slice(-8)}</span>
          <Badge variant="verified">Connected</Badge>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Record Supply Event</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Product ID *">
              <input
                required value={productId} onChange={(e) => setProductId(e.target.value)}
                placeholder="PROD-A1B2C3D4E5F6" className={inputClass}
              />
            </Field>

            <Field label="Event Type *">
              <select
                required value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                className={inputClass}
              >
                {EVENT_TYPES.map((t) => <option key={t} value={t}>{t.replace("_", " ")}</option>)}
              </select>
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="City">
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Rotterdam" className={inputClass} />
              </Field>
              <Field label="Country">
                <input value={country} onChange={(e) => setCountry(e.target.value)} placeholder="Netherlands" className={inputClass} />
              </Field>
              <Field label="Latitude">
                <input type="number" step="any" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="51.9225" className={inputClass} />
              </Field>
              <Field label="Longitude">
                <input type="number" step="any" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="4.4792" className={inputClass} />
              </Field>
            </div>

            {isSuccess && (
              <div className="flex items-center gap-2 text-sm text-brand-300">
                <CheckCircle2 className="w-4 h-4" /> Event recorded on Stellar!
              </div>
            )}
            {isError && (
              <p className="text-sm text-red-400">{error instanceof Error ? error.message : "Failed"}</p>
            )}

            <Button type="submit" loading={isPending} disabled={!connected} className="w-full">
              Sign &amp; Submit to Stellar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

const inputClass = cn(
  "w-full bg-white/[0.03] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white",
  "placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500/40 transition-all",
  "[&>option]:bg-ink-850 [&>option]:text-white"
);

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-400">{label}</span>
      {children}
    </label>
  );
}
