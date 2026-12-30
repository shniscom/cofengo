"use client";

import { useEffect } from "react";
import { saveTable } from "./table";

// Masaya ozel QR (?masa=5) okutulduysa masa numarasini hatirlar.
export default function TableCapture() {
  useEffect(() => {
    const table = new URLSearchParams(window.location.search).get("masa");
    if (table && /^\d{1,3}$/.test(table)) saveTable(table);
  }, []);
  return null;
}
