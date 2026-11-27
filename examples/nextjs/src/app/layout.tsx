import type { ReactNode } from "react";

export const metadata = {
  title: "Zealakit TreeView — Next.js example",
  description: "Server-rendered and interactive TreeView examples.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
