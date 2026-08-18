import { SHOW_DEMO_BANNER } from "@/lib/config";

/**
 * Sits above checkout. States plainly that there is no payment step here —
 * see src/lib/config.ts for how to switch it off.
 */
export function DemoBanner() {
  if (!SHOW_DEMO_BANNER) return null;

  return (
    <div className="border-y border-clay/40 bg-clay/10">
      <div className="grid12 py-3">
        <p className="t-label col-span-12 text-clay">Demo build</p>
        <p className="t-body col-span-12 mt-1 max-w-none text-sm text-ink/80">
          No payment is taken here. The atelier invoices directly once
          measurements are confirmed, so this is exactly how checkout behaves
          for the client — there is simply no card form to remove later.
        </p>
      </div>
    </div>
  );
}
