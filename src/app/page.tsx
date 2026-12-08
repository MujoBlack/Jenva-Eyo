import Motion from "@/components/Motion";
import StoryAbout from "@/components/StoryAbout";
import StoryIntro from "@/components/StoryIntro";
import StageCities from "@/components/StageCities";
import Released from "@/components/Released";
import Network from "@/components/Network";
import BookJenva from "@/components/BookJenva";
import VideoLightbox from "@/components/VideoLightbox";
import Stickers from "@/components/Stickers";
import {
  Footer,
  Hero,
  Lives,
  Navigation,
  Preloader,
  Signal,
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
        <Released />
        <Network />
        <BookJenva />
        <div className="mask">
          <Signal />
          <Footer />
        </div>
      </main>
      <Motion />
      <VideoLightbox />
      <Stickers />
    </>
  );
}
