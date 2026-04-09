import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Nature from "@/components/Nature";
import Riverside from "@/components/Riverside";
import Dining from "@/components/Dining";
import OrganicLiving from "@/components/OrganicLiving";
import Rooms from "@/components/Rooms";
import NearbyAttractions from "@/components/NearbyAttractions";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Nature />
        <Riverside />
        <Dining />
        <OrganicLiving />
        <Rooms />
        <NearbyAttractions />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
