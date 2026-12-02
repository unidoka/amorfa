"use client";

import Link from "next/link";
import Logo from "@/components/layout/logo/logo";
import { ThemeSwitcher } from "@/components/layout/theme-switcher";
import { Container } from "@/components/ui/container";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-(--outline) bg-(--bg)/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Home" className="flex items-center text-(--on-bg-high)">
          <Logo className="h-8" />
        </Link>
        <ThemeSwitcher />
      </Container>
    </header>
  );
}
