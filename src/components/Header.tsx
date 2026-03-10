import Link from "next/link";
import Logo from "./Logo";
import { Button } from "./ui/button";
import { History, LayoutDashboard, Pill, BarChart } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Logo className="h-6 w-6" />
          <span className="font-bold inline-block font-headline">Aura Ascent</span>
        </Link>
        <nav className="flex items-center space-x-2 ml-auto">
          <Button variant="ghost" asChild>
            <Link href="/dashboard">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              Dashboard
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/history">
              <History className="mr-2 h-4 w-4" />
              History
            </Link>
          </Button>
           <Button variant="ghost" asChild>
            <Link href="/medications">
              <Pill className="mr-2 h-4 w-4" />
              Medications
            </Link>
          </Button>
           <Button variant="ghost" asChild>
            <Link href="/data-trackers">
              <BarChart className="mr-2 h-4 w-4" />
              Data Trackers
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
