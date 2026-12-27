import About from "@/components/home/About";
import DynamicCategories from "@/components/home/DynamicCategories";
import Hero from "@/components/home/Hero";
import WhyChooseUs from "@/components/home/WhyChooseUs";

export default function Home() {
  return (
    <main>
      <Hero />
      <About />
      <DynamicCategories />
      <WhyChooseUs />
    </main>
  );
}
