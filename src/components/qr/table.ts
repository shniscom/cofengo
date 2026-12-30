"use client";

const KEY = "cofengo_table";

export function readTable(): string {
  return typeof window === "undefined" ? "" : (sessionStorage.getItem(KEY) ?? "");
}

export function saveTable(value: string) {
  sessionStorage.setItem(KEY, value);
}
