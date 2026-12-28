import Header from "@/components/public/Header";
import Hero from "@/components/public/Hero";
import ServicesSection from "@/components/public/ServicesSection";
import HoursSection from "@/components/public/HoursSection";
import CoverageSection from "@/components/public/CoverageSection";
import BookingSection from "@/components/public/BookingSection";
import Footer from "@/components/public/Footer";

export default function Home() {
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