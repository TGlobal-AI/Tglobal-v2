import type { Metadata } from "next";

import CapabilitiesGlass from "@/components/draft/CapabilitiesGlass";
import ClientsDock from "@/components/draft/ClientsDock";
import ClosingSheet from "@/components/draft/ClosingSheet";
import FaqGlass from "@/components/draft/FaqGlass";
import GlassFooter from "@/components/draft/GlassFooter";
import GlassDefs from "@/components/draft/GlassDefs";
import GlassNav from "@/components/draft/GlassNav";
import HeroGlass from "@/components/draft/HeroGlass";
import HowGlass from "@/components/draft/HowGlass";
import ProblemGlass from "@/components/draft/ProblemGlass";
import Wallpaper from "@/components/draft/Wallpaper";
import WidgetsGlass from "@/components/draft/WidgetsGlass";

import "./draft.css";

/* DRAFT: iOS-style Liquid Glass home page, for review before it
   replaces "/". Same copy and facts as the live home page. */
export const metadata: Metadata = {
  title: "Draft: Liquid Glass home",
  robots: { index: false, follow: false },
};

export default function GlassHomeDraft() {
  return (
    <>
      <GlassDefs />
      <Wallpaper />
      <GlassNav />
      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
        <HeroGlass />
        <WidgetsGlass />
        <ProblemGlass />
        <HowGlass />
        <CapabilitiesGlass />
        <ClientsDock />
        <FaqGlass />
        <ClosingSheet />
      </main>
      {/* Bottom padding on phones so the floating tab bar never covers the footer. */}
      <div className="relative z-10 pb-24 sm:pb-0">
        <GlassFooter />
      </div>
    </>
  );
}
