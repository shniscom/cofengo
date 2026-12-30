"use client";

import { useEffect, useState } from "react";

export default function Intro() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("cofengo_intro");
    sessionStorage.setItem("cofengo_intro", "1");
    const timer = setTimeout(() => setShow(false), seen ? 0 : 2900);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;
  return (
    <div className="intro" onClick={() => setShow(false)} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="h-36 w-36" fill="none" stroke="#f0c27b" strokeWidth="3.5" strokeLinecap="round">
        <path className="draw" pathLength={1} d="M28 58h56v14a26 26 0 0 1-26 26h-4a26 26 0 0 1-26-26Z" />
        <path className="draw" pathLength={1} d="M84 63h6a11 11 0 0 1 0 22h-9" />
        <path className="draw" pathLength={1} d="M22 108h70" />
        <path className="draw steam" pathLength={1} d="M44 46c-6-8 6-12 0-22" />
        <path className="draw steam" pathLength={1} d="M58 46c-6-8 6-12 0-24" />
        <path className="draw steam" pathLength={1} d="M72 46c-6-8 6-12 0-22" />
      </svg>
      <p className="font-display rise mt-4 text-5xl font-bold" style={{ animationDelay: "0.7s" }}>Cofengo</p>
      <p className="font-script rise mt-1 text-2xl text-gold" style={{ animationDelay: "1.2s" }}>hoş geldiniz</p>
    </div>
  );
}
