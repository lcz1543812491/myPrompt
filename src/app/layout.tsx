import type { Metadata } from "next";
import ThemeRegistry from "@/lib/ThemeRegistry";

export const metadata: Metadata = {
  title: "XSL Validator - Enterprise XSL Code Validator",
  description: "Validate and fix XSL code grammatical mistakes with one-click repair",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ThemeRegistry>
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}