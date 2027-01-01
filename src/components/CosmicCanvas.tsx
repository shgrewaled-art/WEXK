"use client";

import React from "react";

export function CosmicCanvas({ deepWork = false }: { deepWork?: boolean }) {
  return (
    <div
      className={`fixed inset-0 pointer-events-none z-0 transition-opacity duration-500 ${
        deepWork
          ? "bg-[#050507]"
          : "bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.04)_0%,transparent_60%)]"
      }`}
    />
  );
}
