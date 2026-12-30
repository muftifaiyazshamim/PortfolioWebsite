import EngagementSection from "@/components/EngagementSection";
import LiveVideoExperience from "@/components/LiveVideoExperience";
import { PilotModalProvider } from "@/components/PilotModalProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function Home() {
  return (
    <PilotModalProvider>
      <SiteHeader />
      <main id="top" className="relative flex flex-1 flex-col bg-black">
        <LiveVideoExperience />
        <EngagementSection />
      </main>
      <SiteFooter />
    </PilotModalProvider>
  );
}
