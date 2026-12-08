import Motion from "@/components/Motion";
import StoryAbout from "@/components/StoryAbout";
import StoryIntro from "@/components/StoryIntro";
import StageCities from "@/components/StageCities";
import {
  Footer,
  Hero,
  Lives,
  Navigation,
  Preloader,
  Signal,
  Tracks,
  Vibe,
} from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Navigation />
      <Preloader />
      <main>
        <Hero />
        <Vibe />
        <StoryIntro />
        <StoryAbout />
        <StageCities />
        <Lives />
        <Tracks />
        <div className="mask">
          <Signal />
          <Footer />
        </div>
      </main>
      <Motion />
    </>
  );
}
