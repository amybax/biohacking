"use client";

import { useSearchParams, useRouter, Suspense } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { dataCollectionMethodRecommendation } from '@/lib/actions';
import type { StoredGem, DataCollectionRecommendation, SelectedDataCollection } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2, Smartphone, Watch } from 'lucide-radix';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

function DataSetup() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { toast } = useToast();
    const [isPending, startTransition] = useTransition();
    const [gems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
    const [, setSelectedCollectionMethods] = useLocalStorage<SelectedDataCollection>('aura-ascent-datacollection', {});
    
    const [recommendations, setRecommendations] = useState<DataCollectionRecommendation[] | null>(null);
    const [selected, setSelected] = useState<SelectedDataCollection>({});

    const gemId = searchParams.get('gemId');

    useEffect(() => {
        if (!gemId) return;

        const gem = gems.find(g => g.id === gemId);
        if (!gem) return;

        startTransition(async () => {
            try {
                const result = await dataCollectionMethodRecommendation({
                    healthGoals: gem.userInput.healthGoals,
                    medications: gem.userInput.medications.map(({name, dosage})=>({name, dosage})),
                    geminiGemAdvice: gem.advice.join(' ')
                });
                setRecommendations(result.recommendations);
            } catch (error) {
                toast({
                    variant: 'destructive',
                    title: 'Error fetching recommendations',
                    description: 'Could not load data collection suggestions. Please try again later.'
                })
            }
        });

    }, [gemId, gems, toast]);

    const handleSelection = (name: string, isChecked: boolean) => {
        setSelected(prev => ({...prev, [name]: isChecked}));
    }

    const handleFinish = () => {
        setSelectedCollectionMethods(selected);
        toast({
            title: 'Setup Complete!',
            description: 'Your data collection preferences have been saved.'
        });
        router.push('/dashboard');
    }

    const renderIcon = (type?: string) => {
        if (type === 'app') return <Smartphone className="h-6 w-6 text-accent" />;
        if (type === 'device') return <Watch className="h-6 w-6 text-accent" />;
        return <Smartphone className="h-6 w-6 text-accent" />;
    };

    return (
        <div className="container py-8 md:py-12 animate-fade-in">
            <h1 className="text-3xl font-bold font-headline text-center mb-4">Data Collection Setup</h1>
            <p className="text-foreground/80 text-center max-w-2xl mx-auto mb-8">
                Based on your goals and Gemini Gem, here are some recommended apps and devices to help you track your progress. Select the ones you'd like to use.
            </p>

            <div className="max-w-3xl mx-auto space-y-4">
                {!recommendations ? (
                    Array.from({length: 3}).map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="flex flex-row items-center gap-4">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div className='w-full space-y-2'>
                                    <Skeleton className="h-6 w-1/2" />
                                    <Skeleton className="h-4 w-full" />
                                </div>
                            </CardHeader>
                        </Card>
                    ))
                ) : (
                    recommendations.map(rec => (
                        <Card key={rec.name} className={`transition-all ${selected[rec.name] ? 'border-primary' : ''}`}>
                            <CardHeader>
                                <div className="flex items-start gap-4">
                                    {renderIcon(rec.type)}
                                    <div className="flex-grow">
                                        <CardTitle>{rec.name}</CardTitle>
                                        <CardDescription>{rec.description}</CardDescription>
                                    </div>
                                    <Checkbox 
                                        className="h-6 w-6 mt-1" 
                                        onCheckedChange={(isChecked) => handleSelection(rec.name, !!isChecked)} 
                                        checked={!!selected[rec.name]}
                                        aria-label={`Select ${rec.name}`}
                                    />
                                </div>
                            </CardHeader>
                        </Card>
                    ))
                )}
            </div>

            <div className="text-center mt-8">
                <Button size="lg" onClick={handleFinish} disabled={isPending || !recommendations}>
                    Finish Setup
                </Button>
            </div>
        </div>
    );
}


export default function DataSetupPage() {
    return (
        <Suspense fallback={<div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
            <DataSetup />
        </Suspense>
    )
}
