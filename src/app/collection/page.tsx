import type { Metadata } from "next";

import { CollectionGrid } from "@/components/collection/CollectionGrid";

export const metadata: Metadata = {
  title: "The collection",
  description:
    "Five hand-painted linen co-ord sets. Filter by motif and colour, or read the whole collection in order.",
};

export default function CollectionPage() {
  return (
    <div>
      {/*
        The opener was set in the full display face and run off the right edge
        on purpose — "collection" arriving as `collectio` with the n past the
        viewport. As a one-off gesture that works; as the top of the page you
        land on from the header it read as a rendering fault, and the standfirst
        underneath started at column 4 with nothing above it, so the whole block
        looked unaligned. Same face, sized to fit, everything on one margin.
      */}
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="t-display-sm col-span-12 lg:col-span-6">collection</h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          Five pieces, numbered in the order the atelier painted them. Each one
          is cut only after it is ordered, so what you see is the whole
          collection as it stands today.
        </p>
      </section>

      <CollectionGrid />
    </div>
  );
}
