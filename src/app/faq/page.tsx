import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Questions",
  description: "The questions the studio is actually asked, answered plainly.",
};

const QUESTIONS: [string, React.ReactNode][] = [
  [
    "Is the painting really by hand?",
    <>
      Yes, all of it, including the borders. That is why no two pieces are
      identical and why the collection is five pieces rather than fifty. If you
      want to see the brush marks, the{" "}
      <Link href="/collection/peacock-dream" className="underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-terracotta">
        lens on any piece
      </Link>{" "}
      magnifies the actual photograph rather than a rendering of it.
    </>,
  ],
  [
    "Will the paint crack or wash out?",
    <>
      Neither, if it is washed cold by hand. The pigment is bound into the
      fibre and cured flat for a day before the piece is finished, so it flexes
      with the linen instead of sitting on top of it. Machine washing is what
      breaks that bond — see{" "}
      <Link href="/care" className="underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-terracotta">
        care
      </Link>
      .
    </>,
  ],
  [
    "How long does an order take?",
    "Twelve to fourteen days from the day you confirm. The piece is cut to you and then painted, and the painting alone is two to four days depending on how much border it carries.",
  ],
  [
    "Can I have a motif that is not in the collection?",
    <>
      Often, yes. Send the idea through the{" "}
      <Link href="/atelier" className="underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-terracotta">
        atelier
      </Link>{" "}
      and the studio will send a drawing before anything is cut. New motifs add
      roughly a week.
    </>,
  ],
  [
    "What if it does not fit?",
    "Tell us and we will alter it. Because everything is cut to measure there is no restocking to do, so an alteration is usually quicker and cheaper than a return — send measurements and photographs and the studio will say what it can do.",
  ],
  [
    "How do I pay?",
    <>
      An invoice follows once the atelier has confirmed your measurements, so
      nothing is charged at the moment you order. If you would rather settle it
      in conversation, the studio also takes orders directly over{" "}
      <Link href="/contact" className="underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-terracotta">
        WhatsApp
      </Link>
      .
    </>,
  ],
  [
    "Can I exchange it, or send it back?",
    <>
      Exchange within 14 days, and alteration free within 30 — because the
      piece was cut to measurements you gave us, a fit that is not right is
      ours to correct. The full position is on{" "}
      <Link href="/returns" className="underline decoration-[var(--hairline-strong)] underline-offset-4 hover:text-terracotta">
        returns and exchange
      </Link>
      .
    </>,
  ],
];

export default function FaqPage() {
  return (
    <div className="pb-24">
      <section className="grid12 pt-10 md:pt-16">
        <h1 className="col-span-12 text-4xl leading-tight lg:col-span-6">
          Questions
        </h1>
        <p className="t-body col-span-12 mt-6 text-lg lg:col-span-5 lg:col-start-8 lg:mt-2">
          These are the ones the studio is actually asked, in roughly the order
          they come up. If yours is not here, ask it directly — someone reads
          every message.
        </p>
      </section>

      <section className="grid12 mt-16">
        <dl className="col-span-12 lg:col-span-8 lg:col-start-3">
          {QUESTIONS.map(([question, answer], i) => (
            <div
              key={question}
              className="border-t border-[var(--hairline)] py-8 last:border-b"
            >
              <dt className="flex gap-5">
                <span className="t-label pt-1.5 text-ink/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-lg leading-snug">{question}</span>
              </dt>
              <dd className="mt-3 pl-[3.1rem] text-sm leading-[1.75] text-ink/85">
                {answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="grid12 mt-20">
        <div className="col-span-12 lg:col-span-6 lg:col-start-3">
          <p className="t-body text-lg">Something else on your mind?</p>
          <Link
            href="/contact"
            className="t-label mt-6 inline-block border border-ink px-5 py-4 transition-colors duration-500 [transition-timing-function:var(--ease-settle)] hover:bg-ink hover:text-paper"
          >
            Ask the studio
          </Link>
        </div>
      </section>
    </div>
  );
}
