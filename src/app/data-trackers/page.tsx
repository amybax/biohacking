"use client";

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useLocalStorage from '@/hooks/use-local-storage';
import { StoredGem, OnboardingState } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateGeminiGem } from '@/lib/actions';
import Link from 'next/link';
import { DATA_COLLECTION_PRODUCTS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

export default function DataTrackersPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [gems, setGems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
    const [latestGem, setLatestGem] = useState<StoredGem | null>(null);
    const [selectedProducts, setSelectedProducts] = useState<OnboardingState['selectedProducts']>({});
    const [preferredTracking, setPreferredTracking] = useState<string[]>([]);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        if (gems && gems.length > 0) {
            const sortedGems = [...gems].sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());
            const latest = sortedGems[0];
            setLatestGem(latest);
            setSelectedProducts(latest.userInput.selectedProducts);
            setPreferredTracking(latest.userInput.preferredTracking);
        }
    }, [gems]);

    const handleProductSelection = (trackingType: string, productName: string) => {
        setSelectedProducts(prev => ({
            ...prev,
            [trackingType]: prev[trackingType] === productName ? '' : productName,
        }));
    };

    const handleCreateUpdatedGem = () => {
        if (!latestGem) return;
        
        startTransition(async () => {
            try {
                const updatedUserInput = {
                    ...latestGem.userInput,
                    selectedProducts: selectedProducts,
                };

                const gem = await generateGeminiGem(updatedUserInput);
                
                const newGem: StoredGem = {
                    ...gem,
                    id: new Date().toISOString(),
                    date: new Date().toLocaleDateString(),
                    isFavorite: false,
                    userInput: updatedUserInput,
                };

                setGems([...gems, newGem]);
                toast({
                    title: 'Gem Updated!',
                    description: 'Your Gemini Gem has been updated with your new data trackers.',
                });
                router.push(`/dashboard?gemId=${newGem.id}`);
            } catch (error) {
                toast({
                    variant: 'destructive',
                    title: 'Error Updating Gem',
                    description: 'There was a problem creating your updated gem. Please try again.',
                });
            }
        });
    };

    if (!latestGem) {
        return (
            <div className="container py-8 md:py-12 text-center">
                <h1 className="text-2xl font-bold mb-4">No Gem Found</h1>
                <p className="text-muted-foreground mb-4">You need to create a Gem first to manage your data trackers.</p>
                <Button asChild>
                    <Link href="/onboarding">Create a New Gem</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container py-8 md:py-12 animate-fade-in">
            <div className="max-w-5xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold font-headline mb-2">Your Data Trackers</h1>
                    <p className="text-muted-foreground max-w-2xl mx-auto">Update your data collection tools. This will generate a new Gemini Gem based on your selections.</p>
                </div>
                
                <div className="space-y-8">
                    {preferredTracking.map((trackingType) => (
                        <div key={trackingType}>
                            <h3 className="text-xl font-semibold mb-4 text-center">
                                {trackingType.replace(" (Continuous Glucose Monitor)","")}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {(DATA_COLLECTION_PRODUCTS[trackingType] || []).map((product) => {
                                    const isSelected = selectedProducts[trackingType] === product.name;
                                    return (
                                      <Card
                                        key={product.name}
                                        className={cn(
                                          "flex flex-col h-full transition-all overflow-hidden",
                                          isSelected
                                            ? "border-accent ring-2 ring-accent"
                                            : "border-border"
                                        )}
                                      >
                                         <div className="w-full overflow-hidden">
                                            <Image
                                                src={`${product.imageUrl}?v=2`}
                                                alt={product.name}
                                                width={360}
                                                height={190}
                                                className="w-full h-auto object-cover"
                                                data-ai-hint={product.imageHint}
                                            />
                                        </div>
                                        <div className="p-4 flex flex-col flex-grow text-center">
                                            <p className="text-base font-medium mt-1">{product.price}</p>
                                            <CardTitle className="text-lg font-semibold">{product.name}</CardTitle>
                                            
                                            {product.monthlyCost && (
                                                <p className="text-sm text-muted-foreground">{product.monthlyCost}</p>
                                            )}
                                            {product.notes && (
                                              <p className="text-xs text-muted-foreground mt-2">
                                                {product.notes}
                                              </p>
                                            )}
            
                                            {product.tags && product.tags.length > 0 && (
                                                <div className="flex flex-wrap gap-1 mt-2 justify-center">
                                                {product.tags.map((tag) => (
                                                    <Badge key={tag} variant="secondary">{tag}</Badge>
                                                ))}
                                                </div>
                                            )}
                                        </div>
                                        <CardFooter className="grid grid-cols-2 gap-2 p-4 mt-auto">
                                            <Button asChild variant="outline">
                                                <a href={product.url} target="_blank" rel="noopener noreferrer">Learn more</a>
                                            </Button>
                                            <Button
                                                onClick={() => handleProductSelection(trackingType, product.name)}
                                                variant={isSelected ? 'secondary' : 'default'}
                                            >
                                                {isSelected ? 'Selected' : 'Select'}
                                            </Button>
                                        </CardFooter>
                                      </Card>
                                    )
                                  })}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-8">
                    <Button size="lg" onClick={handleCreateUpdatedGem} disabled={isPending}>
                        {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating...
                            </>
                        ) : "Create Updated Gem"}
                    </Button>
                </div>
            </div>
        </div>
    );
}
