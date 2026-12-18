import { HeroScreen } from "@/components/hero-screen";
import { InspectModeProvider } from "@/components/inspect-mode";

export default function Page() {
  return (
    <InspectModeProvider>
      <HeroScreen />
    </InspectModeProvider>
  );
}
