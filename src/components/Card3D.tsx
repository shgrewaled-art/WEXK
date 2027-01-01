"use client";

import React from "react";

interface Card3DProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number;
}

export function Card3D({ children, className = "", onClick }: Card3DProps) {
  return (
    <div onClick={onClick} className={`relative overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
