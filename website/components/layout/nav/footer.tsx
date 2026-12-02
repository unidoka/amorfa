import { Container } from "@/components/ui/container";
import { MadeOnAmorfa } from "@/components/made-on-amorfa";

export function Footer() {
  return (
    <footer className="border-t border-(--outline)">
      <Container className="flex flex-col items-start justify-between gap-3 py-6 sm:flex-row sm:items-center">
        <p className="text-xs text-(--on-bg-low)">Amorfa - AI dev with no tech debt</p>
        <MadeOnAmorfa />
      </Container>
    </footer>
  );
}
