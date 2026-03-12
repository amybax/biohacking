import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import Logo from "@/components/Logo";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] p-4 text-center bg-background animate-fade-in">
      <div className="relative mb-8">
        <div className="absolute -inset-2">
            <div className="w-full h-full max-w-sm mx-auto lg:mx-0 opacity-30 blur-lg bg-gradient-to-r from-yellow-400 via-green-300 to-blue-400"></div>
        </div>
        <Logo className="w-24 h-24 text-foreground relative" />
      </div>

      <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tight text-foreground mb-4">
        Welcome to Peppy
      </h1>
      <p className="max-w-2xl text-lg md:text-xl text-foreground/80 mb-8">
        Discover your personalized path to wellness. Let's create your unique 'Gemini Gem' to guide your journey towards physical, mental, and emotional harmony.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild size="lg" className="font-bold group">
          <Link href="/onboarding" prefetch={false}>
            Get Started
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
