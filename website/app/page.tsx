import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { MadeOnAmorfa } from "@/components/made-on-amorfa";

export const metadata: Metadata = {
  title: "Amorfa starter",
};

const STEPS = [
  {
    title: "Open your agent",
    body: "Claude Code, Cursor, OpenCode. AGENTS.md and .agents/skills are already in the repo — nothing to install.",
  },
  {
    title: "Describe the change",
    body: "“Add a notes API with tests.” The agent reads the AGENTS.md next to the service it touches.",
  },
  {
    title: "Review and ship",
    body: "Read the diff, run the tests, then docker compose up -d --build.",
  },
];

export default function Home() {
  return (
    <Container className="py-16 md:py-24">
      <h1 className="text-display-1 max-w-2xl text-balance">Start here, start now</h1>

      <p className="mt-5 max-w-2xl text-body-3 text-(--on-bg-medium)">
        Selected stack and new way to easily document project - that's all for you. Focus on product, not on tech debt.
      </p>

      <Button asChild className="mt-8">
        <a href="https://unidoka.com/amorfa" target="_blank" rel="noopener noreferrer">
          Amorfa home page
        </a>
      </Button>

      <h2 className="mt-16 mb-4 text-body-5 uppercase tracking-widest text-(--on-bg-low)">
        Next steps
      </h2>

      <ol className="divide-y divide-(--outline) border-y border-(--outline)">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-6 py-5">
            <span className="pt-0.5 font-mono text-sm tabular-nums text-(--on-bg-low)">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="font-medium">{step.title}</p>
              <p className="mt-1 text-sm text-(--on-bg-medium)">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <h2 className="mt-16 mb-4 text-body-5 uppercase tracking-widest text-(--on-bg-low)">
        Keep the badge
      </h2>

      <p className="max-w-2xl text-sm text-(--on-bg-medium)">
        Please, put this badge in the footer to extend and support project :)
      </p>
    </Container>
  );
}
