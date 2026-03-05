"use client";

import { useSearchParams, useRouter } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { StoredGem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, Lightbulb, CheckCircle, Wind, FileText, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

function GemDisplay() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [gems, setGems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
    const [currentGem, setCurrentGem] = useState<StoredGem | null>(null);

    const gemId = searchParams.get('gemId');

    useEffect(() => {
        const gemToDisplay = gems.find(g => g.id === gemId) || (gems.length > 0 ? gems[gems.length - 1] : null);
        if (gemToDisplay) {
            setCurrentGem(gemToDisplay);
        }
    }, [gemId, gems]);

    const toggleFavorite = () => {
        if (!currentGem) return;
        const updatedGems = gems.map(g =>
            g.id === currentGem.id ? { ...g, isFavorite: !g.isFavorite } : g
        );
        setGems(updatedGems);
    };

    if (!currentGem) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-8 h-full">
                <h2 className="text-2xl font-bold mb-4 font-headline">No Gem Found</h2>
                <p className="text-foreground/80 mb-6">It looks like you haven't generated a gem yet.</p>
                <Button asChild>
                    <Link href="/onboarding">Start Your Journey</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container py-8 md:py-12 animate-fade-in">
            <Card className="max-w-4xl mx-auto shadow-xl overflow-hidden">
                <CardHeader className="bg-secondary/50">
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-3xl font-bold font-headline mb-2">{currentGem.title}</CardTitle>
                            <CardDescription>Your personalized wellness guide, generated on {currentGem.date}.</CardDescription>
                        </div>
                        <Button variant="ghost" size="icon" onClick={toggleFavorite} aria-label="Toggle Favorite">
                            <Star className={`h-6 w-6 transition-colors ${currentGem.isFavorite ? 'text-primary fill-primary' : 'text-muted-foreground'}`} />
                        </Button>
                    </div>
                </CardHeader>
                <CardContent className="p-6 md:p-8 grid gap-8">
                    <p className="text-lg leading-relaxed">{currentGem.introduction}</p>
                    
                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h3 className="flex items-center text-xl font-semibold font-headline"><Lightbulb className="mr-3 h-6 w-6 text-accent" />Advice</h3>
                            <ul className="space-y-3 list-inside">
                                {currentGem.advice.map((item, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="space-y-4">
                            <h3 className="flex items-center text-xl font-semibold font-headline"><Wind className="mr-3 h-6 w-6 text-accent" />Actionable Practices</h3>
                            <ul className="space-y-3 list-inside">
                                {currentGem.actionablePractices.map((item, index) => (
                                    <li key={index} className="flex items-start">
                                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg">
                        <h4 className="flex items-center font-semibold mb-2"><FileText className="mr-2 h-5 w-5" />How this was tailored for you</h4>
                        <p className="text-sm text-muted-foreground">{currentGem.explanation}</p>
                    </div>
                    
                    <div className="border-t pt-6 text-center">
                         <h3 className="text-lg font-semibold mb-4 font-headline">Ready for the next step?</h3>
                         <Button asChild size="lg" className="font-bold group">
                            <Link href={`/data-setup?gemId=${currentGem.id}`}>
                                Setup Data Collection
                                <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}


export default function DashboardPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <GemDisplay />
        </Suspense>
    );
}
