import About from "@/components/home/About";
import DynamicCategories from "@/components/home/DynamicCategories";
import EnvironmentalImpact from "@/components/home/EnvironmentalImpact";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import JoinEcoCycle from "@/components/home/JoinEcoCycle";
import RecyclingAwareness from "@/components/home/RecyclingAwareness";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <DynamicCategories />
      <WhyChooseUs />
      <HowItWorks />
      <RecyclingAwareness />
      <EnvironmentalImpact />
      <JoinEcoCycle />
      
    </main>
  );
}
