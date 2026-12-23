import Motion from "@/components/Motion";
import StoryAbout from "@/components/StoryAbout";
import StoryIntro from "@/components/StoryIntro";
import StageCities from "@/components/StageCities";
import Released from "@/components/Released";
import Network from "@/components/Network";
import BookJenva from "@/components/BookJenva";
import VideoLightbox from "@/components/VideoLightbox";
import Stickers from "@/components/Stickers";
import CtaFoot from "@/components/CtaFoot";
import StickerNav from "@/components/StickerNav";
import { Hero, Lives, Preloader, Vibe } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <StickerNav />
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
        <CtaFoot />
      </main>
      <Motion />
      <VideoLightbox />
      <Stickers />
    </>
  );
}
