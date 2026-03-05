"use client";

import { useState } from 'react';
import Link from 'next/link';
import useLocalStorage from '@/hooks/use-local-storage';
import type { StoredGem } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star, ToggleRight, ToggleLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export default function HistoryPage() {
    const [gems, setGems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
    const [showFavorites, setShowFavorites] = useState(false);

    const filteredGems = (showFavorites ? gems.filter(g => g.isFavorite) : gems).sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());

    return (
        <div className="container py-8 md:py-12 animate-fade-in">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold font-headline">Gem History</h1>
                <div className="flex items-center space-x-2">
                    <Switch
                        id="favorites-only"
                        checked={showFavorites}
                        onCheckedChange={setShowFavorites}
                    />
                    <Label htmlFor="favorites-only">Show Favorites Only</Label>
                </div>
            </div>

            {filteredGems.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredGems.map(gem => (
                        <Card key={gem.id} className="flex flex-col">
                            <CardHeader>
                                {gem.isFavorite && <Star className="absolute top-4 right-4 h-5 w-5 text-primary fill-primary" />}
                                <CardTitle className="pr-8 font-headline">{gem.title}</CardTitle>
                                <CardDescription>Generated on {gem.date}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-muted-foreground line-clamp-3">{gem.introduction}</p>
                            </CardContent>
                            <CardFooter className="flex justify-between">
                                <Badge variant="secondary">{gem.userInput.wellnessFocus} focus</Badge>
                                <Button asChild variant="outline">
                                    <Link href={`/dashboard?gemId=${gem.id}`}>View Gem</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 border-2 border-dashed rounded-lg">
                    <h2 className="text-xl font-semibold mb-2">{showFavorites ? 'No Favorite Gems Yet' : 'No Gems Generated Yet'}</h2>
                    <p className="text-muted-foreground mb-4">
                        {showFavorites ? 'Mark gems as favorites to see them here.' : 'Your generated gems will appear here.'}
                    </p>
                    <Button asChild>
                        <Link href="/onboarding">Create a New Gem</Link>
                    </Button>
                </div>
            )}
        </div>
    );
}
