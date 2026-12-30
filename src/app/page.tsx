import { readdirSync } from "node:fs";
import path from "node:path";
import EngagementSection from "@/components/EngagementSection";
import LiveVideoExperience from "@/components/LiveVideoExperience";
import { PilotModalProvider } from "@/components/PilotModalProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const FRAMES_DIR = path.join(process.cwd(), "public", "frames");

/** Counts the extracted background frames at build time so the client engine never hard-codes a number. */
function countFrames(): number {
  return readdirSync(FRAMES_DIR).filter((file) => file.endsWith(".webp")).length;
}

export default function Home() {
  const frameCount = countFrames();

  return (
    <PilotModalProvider>
      <SiteHeader />
      <main id="top" className="relative flex flex-1 flex-col bg-black">
        <LiveVideoExperience frameCount={frameCount} />
        <EngagementSection />
      </main>
      <SiteFooter />
    </PilotModalProvider>
  );
}
