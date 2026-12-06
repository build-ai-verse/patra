import { Composition } from "remotion";
import { Promo, PROMO_FRAMES, Thumbnail } from "./Promo";
import { BiodataMistakes, MISTAKES_FRAMES } from "./shorts/BiodataMistakes";
import { VibeCheck, VIBE_FRAMES } from "./shorts/VibeCheck";
import { ResumePaths, PATHS_FRAMES } from "./shorts/ResumePaths";
import { GoluSkit, GOLU_FRAMES } from "./shorts/GoluSkit";
import { Walkthrough, WALKTHROUGH_FRAMES, WalkthroughThumb } from "./walkthrough/Walkthrough";

export const Root = () => (
  <>
    {/* Short #1 (launch promo): Instagram Reels + YouTube Shorts */}
    <Composition id="Reel" component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1080} height={1920} />
    {/* Short #1 as a regular YouTube (landscape) video */}
    <Composition id="YouTube" component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1920} height={1080} />
    {/* YouTube thumbnail */}
    <Composition id="Thumbnail" component={Thumbnail} durationInFrames={1} fps={30} width={1280} height={720} />
    {/* Short #2: "Biodata ki 3 galtiyan" (vertical, with music + SFX) */}
    <Composition id="Short02Mistakes" component={BiodataMistakes} durationInFrames={MISTAKES_FRAMES} fps={30} width={1080} height={1920} />
    {/* Short #3: "Aapki shaadi ka VIBE kya hai?" (5 colours, 5 animated themed worlds) */}
    <Composition id="Short03Vibes" component={VibeCheck} durationInFrames={VIBE_FRAMES} fps={30} width={1080} height={1920} />
    {/* Short #4: "Recruiter sirf 6 second deta hai" (ready resume profiles: SE Python/Java/UI + AI, Accounting) */}
    <Composition id="Short04ResumePaths" component={ResumePaths} durationInFrames={PATHS_FRAMES} fps={30} width={1080} height={1920} />
    {/* Short #5: cartoon skit, Golu (rigged 2D character) transforms through ITI / Electrical / B.Com / AI Engineer (Premium), ₹5 */}
    <Composition id="Short05Golu" component={GoluSkit} durationInFrames={GOLU_FRAMES} fps={30} width={1080} height={1920} />
    {/* Long-form product walkthrough with simulated payment (LinkedIn + YouTube, 16:9) */}
    <Composition id="Walkthrough" component={Walkthrough} durationInFrames={WALKTHROUGH_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="WalkthroughThumb" component={WalkthroughThumb} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
