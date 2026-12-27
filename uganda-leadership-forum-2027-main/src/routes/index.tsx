import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/forum/Hero";
import { Logo } from "@/components/forum/Photo";
import { RegistrationSection } from "@/components/forum/RegistrationSection";
import { WhySection } from "@/components/forum/WhySection";

const TITLE = "Uganda Leadership Forum 2027 · Pre-register";
const DESCRIPTION =
  "Africa Unlocked: Liberty, Leadership and Opportunity. Join students and young leaders on 20 March 2027. Pre-register in under a minute.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Hero />
      <main>
        <WhySection />
        <RegistrationSection />
      </main>
      <footer className="border-t border-line bg-background">
        <div className="safe-x mx-auto flex w-full max-w-6xl flex-col items-center gap-4 pt-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] text-center sm:flex-row sm:justify-between sm:text-left">
          <Logo className="h-10" />
          <p className="text-sm text-muted-foreground">
            Uganda Leadership Forum 2027 · Students For Liberty Africa · @africansfl
          </p>
        </div>
      </footer>
    </>
  );
}
