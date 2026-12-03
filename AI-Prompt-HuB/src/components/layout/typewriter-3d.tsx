"use client";

import React, { useState, useEffect } from "react";

interface Typewriter3DProps {
  titles?: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
}

export function Typewriter3D({
  titles = [
    "⚡ PritomX HuB ⚡",
    "Cyber Full Stack Developer",
    "Security Researcher & Bug Hunter",
    "AI Prompt Engineering Master",
    "Build Secure · Code Scalable",
  ],
  typingSpeed = 100,
  deletingSpeed = 50,
  pauseDuration = 1800,
}: Typewriter3DProps) {
  const [currentText, setCurrentText] = useState("");
  const [index, setIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fullText = titles[index % titles.length];

    let timer: NodeJS.Timeout;
    if (isDeleting) {
      timer = setTimeout(() => {
        setCurrentText((prev) => prev.slice(0, -1));
        if (currentText.length <= 1) {
          setIsDeleting(false);
          setIndex((prev) => (prev + 1) % titles.length);
        }
      }, deletingSpeed);
    } else {
      if (currentText.length < fullText.length) {
        timer = setTimeout(() => {
          setCurrentText(fullText.slice(0, currentText.length + 1));
        }, typingSpeed);
      } else {
        timer = setTimeout(() => {
          setIsDeleting(true);
        }, pauseDuration);
      }
    }

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, index, titles, typingSpeed, deletingSpeed, pauseDuration]);

  return (
    <div className="inline-block relative py-2 select-none">
      <div
        className="font-black tracking-tight text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-indigo-500 transition-all duration-150"
        style={{
          textShadow: `
            0 1px 0 #059669,
            0 2px 0 #047857,
            0 3px 0 #065f46,
            0 4px 0 #064e3b,
            0 6px 12px rgba(0, 255, 128, 0.35),
            0 0 20px rgba(6, 182, 212, 0.4)
          `,
          filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.5))",
        }}
      >
        <span>{currentText}</span>
        <span
          className="inline-block w-1.5 h-8 md:h-12 ml-2 bg-emerald-400 align-middle animate-pulse shadow-[0_0_12px_#34d399]"
        />
      </div>
    </div>
  );
}
