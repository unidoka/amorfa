"use client";

import Header from "@/components/layout/nav/header";
import { Footer } from "@/components/layout/footer/footer";
import { Toaster } from "@/components/ui/sonner";

export default function ClientRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <Toaster position="bottom-right" closeButton gap={8} visibleToasts={3} />
    </div>
  );
}
