import type { Metadata } from "next";

import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { MADE_TO_ORDER_DAYS } from "@/data/garments";

export const metadata: Metadata = {
  title: "Made to measure",
  description:
    "Every piece is cut and painted to order. Tell the studio what you have in mind.",
};

export default function AtelierPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Everything is made to measure.
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          There is no stock room. Each piece is cut to the person who ordered
          it and then painted, which takes {MADE_TO_ORDER_DAYS} and is the
          reason the collection is only five pieces long.
        </p>
      </section>

      <section className="grid12 mt-16 md:mt-24" aria-labelledby="how-heading">
        <h2 id="how-heading" className="t-label col-span-12 text-ink/70 lg:col-span-2">
          How it goes
        </h2>
        <ol className="col-span-12 mt-6 lg:col-span-9 lg:col-start-4 lg:mt-0">
          {[
            ["You write", "Tell us the motif, or bring one of your own. If you are between sizes or unsure of a measurement, say so — that is what this step is for."],
            ["We answer", "Usually the same day, on WhatsApp. If the motif is new we will send a drawing before anything is cut."],
            ["We cut and paint", `${MADE_TO_ORDER_DAYS} from the day you confirm. You get a photograph before it is packed.`],
          ].map(([title, body], i) => (
            <li
              key={title}
              className="grid grid-cols-12 gap-x-[clamp(0.75rem,1.6vw,1.75rem)] border-t border-[var(--hairline)] py-6 last:border-b"
            >
              <span className="t-label col-span-12 text-ink/70 md:col-span-2">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="col-span-12 mt-2 text-lg md:col-span-3 md:mt-0">{title}</h3>
              <p className="col-span-12 mt-3 text-sm leading-[1.75] text-ink/85 md:col-span-7 md:mt-0">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid12 mt-24 md:mt-32" aria-labelledby="enquiry-heading">
        <h2
          id="enquiry-heading"
          className="t-label col-span-12 text-ink/70 lg:col-span-2"
        >
          The enquiry
        </h2>
        <div className="col-span-12 mt-6 lg:col-span-7 lg:col-start-4 lg:mt-0">
          <EnquiryForm />
        </div>
      </section>
    </div>
  );
}
