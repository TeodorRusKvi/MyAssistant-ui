import "./globals.css";
import type { ReactNode } from "react";
import { MyRuntimeProvider } from "./MyRuntimeProvider";

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <MyRuntimeProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </MyRuntimeProvider>
  );
}