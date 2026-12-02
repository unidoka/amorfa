import "./globals.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import ClientRootLayout from "./client-layout";

const geist = localFont({
  src: "../public/fonts/Geist-VariableFont_wght.woff2",
});

export const metadata: Metadata = {
  title: "Amorfa app",
  description: "Amorfa application",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.className} suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <ClientRootLayout>{children}</ClientRootLayout>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
