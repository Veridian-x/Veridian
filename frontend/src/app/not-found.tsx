import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <p className="text-8xl font-bold gradient-text glow-text mb-4 tracking-tightest">404</p>
      <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">Product Not Found</h1>
      <p className="text-gray-500 mb-8 max-w-sm leading-relaxed">
        No chain of custody exists for that ID on this network. Double-check the Product ID and try
        again.
      </p>
      <Link href="/track">
        <Button>
          <Search className="w-4 h-4" /> Track Another
        </Button>
      </Link>
    </div>
  );
}
