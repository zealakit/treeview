import type { ReactNode } from "react";
import "./styles.css";

export const metadata = {
  title: "Zealakit TreeView — showcase",
  description:
    "Server-rendered and interactive TreeView examples for Next.js App Router.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
