"use client";

import { useState } from "react";
import { useWallet } from "@/hooks/useWallet";
import { useRegisterProduct } from "@/hooks/useProduct";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { generateProductId, cn } from "@/lib/utils";
import { PlusCircle, CheckCircle2, AlertTriangle } from "lucide-react";

interface FormState {
  name: string;
  sku: string;
  category: string;
  manufacturer: string;
  originCity: string;
  originCountry: string;
  originLat: string;
  originLng: string;
}

const INITIAL: FormState = {
  name: "", sku: "", category: "", manufacturer: "",
  originCity: "", originCountry: "", originLat: "", originLng: "",
};

const CATEGORIES = [
  "Food & Beverage", "Electronics", "Pharmaceuticals", "Textiles",
  "Automotive Parts", "Chemicals", "Agriculture", "Luxury Goods", "Other",
];

export default function RegisterPage() {
  const { connected, publicKey } = useWallet();
  const { mutateAsync, isPending, isSuccess, isError, error } = useRegisterProduct();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [generatedId, setGeneratedId] = useState("");

  function set(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const id = generateProductId(form.sku, form.manufacturer);
    setGeneratedId(id);

    await mutateAsync({
      id,
      name: form.name,
      sku: form.sku,
      category: form.category,
      manufacturer: form.manufacturer,
      origin: {
        lat: parseFloat(form.originLat),
        lng: parseFloat(form.originLng),
        city: form.originCity,
        country: form.originCountry,
        countryCode: "",
      },
      currentStatus: "manufactured",
      currentLocation: {
        lat: parseFloat(form.originLat),
        lng: parseFloat(form.originLng),
        city: form.originCity,
        country: form.originCountry,
        countryCode: "",
      },
      metadata:       {},
      createdAt:      Math.floor(Date.now() / 1000),
      manufacturerPublicKey: publicKey ?? "",
    });
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold text-white tracking-tight">Register a Product</h1>
        <p className="text-gray-500 text-sm mt-1.5">Anchor a new product on the Stellar blockchain.</p>
      </div>

      {!connected && (
        <div className="mb-6 flex items-center gap-3 p-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] text-amber-300 text-sm">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          Connect your Freighter wallet to sign the registration transaction.
        </div>
      )}

      {isSuccess && (
        <div className="mb-6 flex items-center gap-3 p-4 rounded-xl border border-brand-500/25 bg-brand-500/[0.07] text-brand-300 text-sm">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          Product registered! ID: <span className="font-mono text-xs">{generatedId}</span>
        </div>
      )}

      <Card>
        <CardHeader><CardTitle>Product Information</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Product Name" required>
              <input
                type="text" required value={form.name} onChange={set("name")}
                placeholder="e.g. Organic Arabica Coffee Beans"
                className={inputClass}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="SKU" required>
                <input type="text" required value={form.sku} onChange={set("sku")} placeholder="COFFEE-001" className={inputClass} />
              </Field>
              <Field label="Category" required>
                <select required value={form.category} onChange={set("category")} className={inputClass}>
                  <option value="">Select...</option>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </Field>
            </div>

            <Field label="Manufacturer / Producer" required>
              <input type="text" required value={form.manufacturer} onChange={set("manufacturer")} placeholder="Company or farm name" className={inputClass} />
            </Field>

            <div className="border-t border-white/5 pt-5">
              <p className="text-sm font-medium text-gray-300 mb-3">Origin Location</p>
              <div className="grid grid-cols-2 gap-4">
                <Field label="City">
                  <input type="text" value={form.originCity} onChange={set("originCity")} placeholder="Addis Ababa" className={inputClass} />
                </Field>
                <Field label="Country">
                  <input type="text" value={form.originCountry} onChange={set("originCountry")} placeholder="Ethiopia" className={inputClass} />
                </Field>
                <Field label="Latitude">
                  <input type="number" step="any" value={form.originLat} onChange={set("originLat")} placeholder="9.145" className={inputClass} />
                </Field>
                <Field label="Longitude">
                  <input type="number" step="any" value={form.originLng} onChange={set("originLng")} placeholder="40.489" className={inputClass} />
                </Field>
              </div>
            </div>

            {isError && (
              <p className="text-sm text-red-400">{error instanceof Error ? error.message : "Registration failed"}</p>
            )}

            <Button type="submit" size="lg" loading={isPending} className="w-full" disabled={!connected}>
              <PlusCircle className="w-4 h-4" />
              Register on Stellar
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

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-400">
        {label}{required && <span className="text-brand-400 ml-0.5">*</span>}
      </span>
      {children}
    </label>
  );
}
