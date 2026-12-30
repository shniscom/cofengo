"use client";

import { CoffeeIcon } from "@phosphor-icons/react/dist/ssr";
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
      <span className="pop flex h-28 w-28 items-center justify-center rounded-full text-white shadow-2xl" style={{ background: "linear-gradient(145deg,#c8905c,#6e3f22)" }}>
        <CoffeeIcon size={60} weight="fill" />
      </span>
      <p className="font-display rise mt-4 text-5xl font-bold" style={{ animationDelay: "0.7s" }}>Cofengo</p>
      <p className="font-script rise mt-1 text-2xl text-gold" style={{ animationDelay: "1.2s" }}>hoş geldiniz</p>
    </div>
  );
}
