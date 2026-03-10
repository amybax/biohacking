"use client";

import { useState, useTransition, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import useLocalStorage from '@/hooks/use-local-storage';
import { StoredGem, Medication } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Pill, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateGeminiGem } from '@/lib/actions';
import Link from 'next/link';

export default function MedicationsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [gems, setGems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
    const [latestGem, setLatestGem] = useState<StoredGem | null>(null);
    const [medications, setMedications] = useState<Medication[]>([]);
    const [isPending, startTransition] = useTransition();
    const medIdCounter = useRef(0);

    useEffect(() => {
        if (gems && gems.length > 0) {
            const sortedGems = [...gems].sort((a, b) => new Date(b.id).getTime() - new Date(a.id).getTime());
            const latest = sortedGems[0];
            setLatestGem(latest);
            setMedications(latest.userInput.medications.map(m => ({ ...m, id: medIdCounter.current++ })));
        }
    }, [gems]);

    const handleMedicationChange = (id: number, field: 'name' | 'dosage', value: string) => {
        setMedications(meds =>
            meds.map(med => (med.id === id ? { ...med, [field]: value } : med))
        );
    };

    const addMedication = () => {
        setMedications([...medications, { id: medIdCounter.current++, name: '', dosage: '' }]);
    };

    const removeMedication = (id: number) => {
        setMedications(medications.filter(m => m.id !== id));
    };

    const handleCreateUpdatedGem = () => {
        if (!latestGem) return;
        
        startTransition(async () => {
            try {
                const updatedUserInput = {
                    ...latestGem.userInput,
                    medications: medications.filter(m => m.name.trim() !== ''),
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
                    description: 'Your Gemini Gem has been updated with your new medication information.',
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
                <p className="text-muted-foreground mb-4">You need to create a Gem first to manage your medications.</p>
                <Button asChild>
                    <Link href="/onboarding">Create a New Gem</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="container py-8 md:py-12 animate-fade-in">
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Pill /> Your Medications
                    </CardTitle>
                    <CardDescription>
                        View and update your current medications. This will generate a new Gemini Gem.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        {medications.map((med) => (
                            <div key={med.id} className="flex items-end gap-4 p-4 border rounded-lg relative group">
                                <div className="flex-grow space-y-2">
                                    <Label htmlFor={`med-name-${med.id}`}>Medication Name</Label>
                                    <Input
                                        id={`med-name-${med.id}`}
                                        value={med.name}
                                        onChange={(e) => handleMedicationChange(med.id!, 'name', e.target.value)}
                                        placeholder="e.g. Aspirin"
                                    />
                                </div>
                                <div className="flex-grow space-y-2">
                                    <Label htmlFor={`med-dosage-${med.id}`}>Dosage</Label>
                                    <Input
                                        id={`med-dosage-${med.id}`}
                                        value={med.dosage}
                                        onChange={(e) => handleMedicationChange(med.id!, 'dosage', e.target.value)}
                                        placeholder="e.g. 81mg daily"
                                    />
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeMedication(med.id!)}
                                    className="h-8 w-8 flex-shrink-0"
                                    aria-label="Remove medication"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                    </div>

                    {medications.length === 0 && (
                        <p className="text-muted-foreground text-center py-4">No medications listed. Add one to get started.</p>
                    )}

                    <div className="flex justify-between items-center pt-6 border-t">
                        <Button variant="outline" onClick={addMedication}>Add Another Medication</Button>
                        <Button onClick={handleCreateUpdatedGem} disabled={isPending}>
                            {isPending ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Updating...
                                </>
                            ) : "Create Updated Gem"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
