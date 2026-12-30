import type { Metadata } from "next";
import TableCapture from "@/components/qr/TableCapture";

export const metadata: Metadata = {
  title: "Cofengo | Size Özel",
  robots: { index: false },
};

export default function QrLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <TableCapture />
      {children}
    </>
  );
}
