"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Logo } from "@/components/Logo";
import Header from "@/components/public/Header";
import Hero from "@/components/public/Hero";
import ServicesSection from "@/components/public/ServicesSection";
import HoursSection from "@/components/public/HoursSection";
import CoverageSection from "@/components/public/CoverageSection";
import BookingSection from "@/components/public/BookingSection";
import Footer from "@/components/public/Footer";

export default function HomeClient() {
  const hydrate = useStore((s) => s.hydrate);
  const hydrated = useStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-mint px-6">
        <div className="animate-pulse">
          <Logo />
        </div>
        <p className="animate-pulse text-[15px] font-medium text-sage">
          Cargando…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-mint">
      <Header />
      <main>
        <Hero />
        <ServicesSection />
        <HoursSection />
        <CoverageSection />
        <BookingSection />
      </main>
      <Footer />
    </div>
  );
}