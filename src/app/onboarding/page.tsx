
"use client";

import { useState, useTransition, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import useLocalStorage from "@/hooks/use-local-storage";
import type {
  OnboardingState,
  ClarifiedMeds,
  StoredGem,
  Medication,
} from "@/lib/types";
import { HEALTH_GOALS, DATA_TRACKING_OPTIONS, DATA_COLLECTION_PRODUCTS } from "@/lib/constants";
import { cn } from "@/lib/utils";

import {
  ArrowLeft,
  ArrowRight,
  Cake,
  MapPin,
  Pill,
  Sparkles,
  Target,
  BarChart,
  Loader2,
  User,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/Logo";
import Confetti from "react-confetti";
import { Badge } from "@/components/ui/badge";
import {
  generateGeminiGem,
  medicationInputClarification,
  recommendedDataTracking,
} from "@/lib/actions";
import Image from "next/image";
import { Label } from "@/components/ui/label";

const totalSteps = 7;

export default function OnboardingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [gems, setGems] = useLocalStorage<StoredGem[]>("aura-ascent-gems", []);
  const [isPending, startTransition] = useTransition();

  const [step, setStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<OnboardingState>({
    name: "",
    location: "",
    birthday: "",
    healthGoals: [],
    medications: [],
    recommendedTracking: [],
    preferredTracking: [],
    wellnessFocus: "",
    selectedProducts: {},
  });
  const [clarifiedMeds, setClarifiedMeds] = useState<ClarifiedMeds | null>(
    null
  );
  const [
    medicationClarificationEdits,
    setMedicationClarificationEdits,
  ] = useState<Medication[]>([]);
  const [birthdayMessage, setBirthdayMessage] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const cakeIconRef = useRef<SVGSVGElement>(null);
  const medIdCounter = useRef(0);
  const [
    confettiSource,
    setConfettiSource,
  ] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [customHealthGoal, setCustomHealthGoal] = useState("");

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    if (typeof window !== "undefined") {
      window.addEventListener("resize", handleResize);
      handleResize();
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const goNext = () => {
    setShowConfetti(false);
    setStep((s) => Math.min(s + 1, totalSteps));
  };
  const goBack = () => {
    setShowConfetti(false);
    setStep((s) => Math.max(s - 1, 1));
  };

  const updateData = (data: Partial<OnboardingState>) => {
    setOnboardingData((prev) => ({ ...prev, ...data }));
  };

  const handleBirthdayChange = (date: string) => {
    updateData({ birthday: date });

    if (!date) {
      setBirthdayMessage(null);
      setShowConfetti(false);
      return;
    }

    const [year, month, day] = date.split("-").map(Number);
    if (!year || !month || !day) {
      setBirthdayMessage(null);
      setShowConfetti(false);
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const currentYear = today.getFullYear();
    let birthDateThisYear = new Date(currentYear, month - 1, day);
    
    let message: string | null = null;
    let doShowConfetti = false;
    
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    
    // Check for upcoming birthday
    let diffMs = birthDateThisYear.getTime() - today.getTime();
    if (diffMs >= 0 && diffMs <= thirtyDaysMs) {
        message = "Happy (almost) Birthday!";
        doShowConfetti = true;
    }

    // Check for recent past birthday
    if (!message) {
        let thirtyDaysAgo = new Date(today.getTime() - thirtyDaysMs);
        if (birthDateThisYear < today && birthDateThisYear >= thirtyDaysAgo) {
            message = "Happy (belated) Birthday!";
            doShowConfetti = true;
        }
    }
    
    // If no recent/upcoming, calculate days until next birthday
    if (!message) {
        let nextBirthday = birthDateThisYear;
        if (birthDateThisYear < today) {
            nextBirthday = new Date(currentYear + 1, month - 1, day);
        }
        const daysUntil = Math.ceil((nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        if (daysUntil > 0) {
             message = `It’s only ${daysUntil} ${daysUntil === 1 ? 'day' : 'days'} until your birthday! Should we start celebrating now?`;
        }
    }

    setBirthdayMessage(message);

    if (doShowConfetti) {
      if (cakeIconRef.current) {
        const rect = cakeIconRef.current.getBoundingClientRect();
        setConfettiSource({
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
        });
      }
      setShowConfetti(true);
      setTimeout(() => {
        setShowConfetti(false);
        setConfettiSource(null);
      }, 3000);
    } else {
      setShowConfetti(false);
      setConfettiSource(null);
    }
  };

  const handleHealthGoalsNext = () => {
    startTransition(async () => {
      const finalGoals = onboardingData.healthGoals.filter(g => g !== 'Other');
      if (onboardingData.healthGoals.includes('Other') && customHealthGoal.trim()) {
          finalGoals.push(customHealthGoal.trim());
      }
      
      if (finalGoals.length > 0) {
        try {
          const { recommendedTrackingTypes } = await recommendedDataTracking({
            healthGoals: finalGoals,
          });
          updateData({ 
            healthGoals: finalGoals,
            recommendedTracking: recommendedTrackingTypes, 
            preferredTracking: recommendedTrackingTypes 
          });
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not fetch tracking recommendations.",
          });
        }
      } else {
        updateData({ healthGoals: finalGoals, recommendedTracking: [], preferredTracking: [] });
      }
      goNext();
    });
  };

  const handleMedClarificationChange = (
    id: number,
    field: "name" | "dosage",
    value: string
  ) => {
    const newMeds = medicationClarificationEdits.map(m => m.id === id ? {...m, [field]: value} : m);
    setMedicationClarificationEdits(newMeds);
  };
  
  const handleDeleteClarifiedMed = (idToDelete: number) => {
    setMedicationClarificationEdits(prev => prev.filter(med => med.id !== idToDelete));
  };

  const handleMedicationNext = () => {
    if (clarifiedMeds) {
      const finalMeds = medicationClarificationEdits.filter(med => med.name.trim() !== '' && med.dosage.trim() !== '');
      updateData({ medications: finalMeds });
      goNext();
      return;
    }

    startTransition(async () => {
      const rawInput = onboardingData.medications[0]?.name;
      if (rawInput && rawInput.trim()) {
        try {
          const result = await medicationInputClarification({
            medicationInput: rawInput,
          });
          if (result.clarificationNeeded && result.medications.length > 0) {
            setClarifiedMeds(result);
            setMedicationClarificationEdits(
              result.medications.map((med) => ({
                ...med,
                id: medIdCounter.current++,
              }))
            );
          } else {
            updateData({ medications: result.medications.filter(m => m.name) });
            goNext();
          }
        } catch (error) {
          toast({
            variant: "destructive",
            title: "Error",
            description: "Could not process medication information.",
          });
        }
      } else {
        updateData({ medications: [] });
        goNext();
      }
    });
  };

  const handleGenerateGem = () => {
    startTransition(async () => {
      try {
        const gem = await generateGeminiGem({
          ...onboardingData,
          medications: onboardingData.medications.map(({ name, dosage }) => ({
            name,
            dosage,
          })), // remove notes
        });
        const newGem: StoredGem = {
          ...gem,
          id: new Date().toISOString(),
          date: new Date().toLocaleDateString(),
          isFavorite: false,
          userInput: onboardingData,
        };
        setGems([...gems, newGem]);
        router.push(`/dashboard?gemId=${newGem.id}`);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Error Generating Gem",
          description:
            "There was a problem creating your gem. Please try again.",
        });
        setStep(totalSteps - 1); // Go back to product selection step
      }
    });
  };

  const motionProps = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
    transition: { duration: 0.3 },
  };

  let CurrentStep;
  switch (step) {
    case 1:
      CurrentStep = (
        <motion.div {...motionProps} key="step-1">
          <h1 className="text-3xl font-bold mb-2 font-headline">
            Welcome to Peppy
          </h1>
          <p className="text-foreground/80 mb-6">
            Put some pep in your step
          </p>
          <p className="text-foreground/80 mb-6 max-w-2xl mx-auto">
            Let’s define your wellness goals. By identifying the right metrics to track, you can gain a deeper understanding of your body and start designing a life that works with your biology.
          </p>
        </motion.div>
      );
      break;
    case 2:
      CurrentStep = (
        <motion.div {...motionProps} key="step-2">
          <h2 className="text-2xl font-bold mb-6 font-headline">
            Let's get to know you a bit better
          </h2>
          <div className="space-y-6 max-w-sm mx-auto text-left">
            <div>
              <Label htmlFor="name" className="font-semibold">
                What's your name?
              </Label>
              <div className="flex items-center gap-3 mt-2">
                <User className="text-accent flex-shrink-0" />
                <Input
                  id="name"
                  type="text"
                  placeholder="Your name"
                  value={onboardingData.name}
                  onChange={(e) => updateData({ name: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="location" className="font-semibold">
                Where are you in the world?
              </Label>
              <div className="flex items-center gap-3 mt-2">
                <MapPin className="text-accent flex-shrink-0" />
                <Input
                  id="location"
                  type="text"
                  placeholder="Your primary location (e.g. City, State or Country)"
                  value={onboardingData.location}
                  onChange={(e) => updateData({ location: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="birthday" className="font-semibold">
                When is your birthday?
              </Label>
              <div className="flex items-center gap-3 mt-2">
                <Cake
                  ref={cakeIconRef}
                  className="text-accent flex-shrink-0"
                />
                <Input
                  id="birthday"
                  type="date"
                  value={onboardingData.birthday}
                  onChange={(e) => handleBirthdayChange(e.target.value)}
                />
              </div>
              <AnimatePresence>
                {birthdayMessage && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-sm text-accent-foreground mt-2 bg-accent/20 p-2 rounded-md"
                  >
                    {birthdayMessage}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      );
      break;
    case 3:
      CurrentStep = (
          <motion.div {...motionProps} key="step-3">
          <h2 className="text-2xl font-bold mb-6 font-headline">
            Are you taking any medications?
          </h2>
          <p className="text-foreground/80 mb-4 max-w-xl mx-auto">
            Enter any medications or supplements you're taking. Please include
            dosage if you can. (e.g., "Aspirin 81mg daily", "Vitamin D 2000
            IU")
          </p>
          {clarifiedMeds ? (
            <div className="space-y-4 text-left max-w-lg mx-auto">
              <h3 className="text-lg font-semibold">
                Please clarify your medications:
              </h3>
              <p className="text-muted-foreground text-sm">
                Our AI assistant needs a little more information. Please fill
                in the missing details.
              </p>
              {medicationClarificationEdits.map((med) => {
                const note = med.notes;
                const isDosageNote = !!note?.toLowerCase().includes("dosage");
                const isNameNote = !!note && !isDosageNote;

                return (
                  <Card key={med.id} className="relative group">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                      onClick={() => handleDeleteClarifiedMed(med.id!)}
                      aria-label="Delete medication"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <CardContent className="pt-6 space-y-4">
                      <div>
                        <Label htmlFor={`med-name-${med.id}`}>
                          Medication Name
                        </Label>
                        <Input
                          id={`med-name-${med.id}`}
                          value={med.name}
                          onChange={(e) =>
                            handleMedClarificationChange(
                              med.id!,
                              "name",
                              e.target.value
                            )
                          }
                          className={cn(
                            "mt-1",
                            isNameNote && "ring-1 ring-destructive"
                          )}
                        />
                        {isNameNote && (
                          <p className="text-sm text-destructive mt-1">
                            {note}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor={`med-dosage-${med.id}`}>Dosage</Label>
                        <Input
                          id={`med-dosage-${med.id}`}
                          value={med.dosage}
                          placeholder="e.g., 250mg daily"
                          onChange={(e) =>
                            handleMedClarificationChange(
                              med.id!,
                              "dosage",
                              e.target.value
                            )
                          }
                          className={cn(
                            "mt-1",
                            isDosageNote && "ring-1 ring-destructive"
                          )}
                        />
                        {isDosageNote && (
                          <p className="text-sm text-destructive mt-1">
                            {note}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              <div className="flex justify-between items-center pt-2">
                  <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" onClick={() => {
                      setClarifiedMeds(null)
                      setMedicationClarificationEdits([])
                  }}>
                      Want to start over?
                  </Button>
                  <p className="text-sm text-muted-foreground">
                  Click "Next" to confirm.
                  </p>
              </div>
            </div>
          ) : (
            <Textarea
              placeholder="List your medications here... e.g. Aspirin 81mg daily, Vitamin D 2000 IU"
              className="min-h-[120px] max-w-lg mx-auto"
              onChange={(e) =>
                updateData({
                  medications: [{ name: e.target.value, dosage: "" }],
                })
              }
              value={onboardingData.medications[0]?.name || ""}
            />
          )}
        </motion.div>
      );
      break;
    case 4:
      CurrentStep = (
        <motion.div {...motionProps} key="step-4">
          <h2 className="text-2xl font-bold mb-6 font-headline">
            What are your health goals?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {HEALTH_GOALS.map((goal) => (
              <Label
                key={goal}
                htmlFor={goal}
                className={cn(
                  "flex h-full cursor-pointer items-center justify-center rounded-lg border-2 p-4 text-center font-medium transition-colors",
                  onboardingData.healthGoals.includes(goal)
                    ? "border-accent bg-accent/20"
                    : "border-border bg-transparent hover:border-accent hover:bg-accent/10"
                )}
              >
                <Checkbox
                  id={goal}
                  className="sr-only"
                  checked={onboardingData.healthGoals.includes(goal)}
                  onCheckedChange={(checked) => {
                    const newGoals = checked
                      ? [...onboardingData.healthGoals, goal]
                      : onboardingData.healthGoals.filter(
                          (g) => g !== goal
                        );
                    updateData({ healthGoals: newGoals });
                  }}
                />
                {goal}
              </Label>
            ))}
            <Label
              key="Other"
              htmlFor="Other"
              className={cn(
                "flex h-full cursor-pointer items-center justify-center rounded-lg border-2 p-4 text-center font-medium transition-colors",
                onboardingData.healthGoals.includes("Other")
                  ? "border-accent bg-accent/20"
                  : "border-border bg-transparent hover:border-accent hover:bg-accent/10"
              )}
            >
              <Checkbox
                id="Other"
                className="sr-only"
                checked={onboardingData.healthGoals.includes("Other")}
                onCheckedChange={(checked) => {
                  const newGoals = checked
                    ? [...onboardingData.healthGoals, "Other"]
                    : onboardingData.healthGoals.filter((g) => g !== "Other");
                  if (!checked) {
                    setCustomHealthGoal("");
                  }
                  updateData({ healthGoals: newGoals });
                }}
              />
              Other
            </Label>
          </div>
          {onboardingData.healthGoals.includes("Other") && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 max-w-2xl mx-auto"
            >
              <Input
                placeholder="Please specify your health goal"
                value={customHealthGoal}
                onChange={(e) => setCustomHealthGoal(e.target.value)}
              />
            </motion.div>
          )}
        </motion.div>
      );
      break;
    case 5:
      CurrentStep = (
          <motion.div {...motionProps} key="step-5">
            <h2 className="text-2xl font-bold mb-6 font-headline">
              What data do you want to track?
            </h2>
            <p className="text-foreground/80 mb-8 max-w-2xl mx-auto">
              Select the types of data you are interested in tracking. We've pre-selected some recommendations based on your goals.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
              {DATA_TRACKING_OPTIONS.map((type) => {
                const isRecommended = onboardingData.recommendedTracking.includes(type);
                const isSelected = onboardingData.preferredTracking.includes(type);
                return (
                  <div
                    key={type}
                    className={cn(
                      "flex h-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 p-4 text-center font-medium transition-colors",
                      isSelected
                        ? "border-accent bg-accent/20"
                        : "border-border bg-transparent hover:border-accent hover:bg-accent/10"
                    )}
                    onClick={() => {
                        const newTracking = isSelected
                          ? onboardingData.preferredTracking.filter(
                              (t) => t !== type
                            )
                          : [...onboardingData.preferredTracking, type];
                        updateData({ preferredTracking: newTracking });
                      }}
                  >
                    <span className="text-lg font-semibold">{type.replace(" (Continuous Glucose Monitor)", "")}</span>
                    {isRecommended && (
                      <Badge variant="secondary" className="font-normal">Recommended</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
      );
      break;
    case 6:
      CurrentStep = (
        <motion.div {...motionProps} key="step-6">
          <h2 className="text-2xl font-bold mb-6 font-headline">
            Select Your Data Collection Tools
          </h2>
          <div className="space-y-8 max-w-5xl mx-auto text-center">
            {onboardingData.preferredTracking.map((trackingType) => (
              <div key={trackingType}>
                <h3 className="text-xl font-semibold mb-4">
                  {trackingType.replace(" (Continuous Glucose Monitor)","")}
                </h3>
                <div
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                >
                  {(DATA_COLLECTION_PRODUCTS[trackingType] || []).map(
                    (product) => {
                      const isSelected = onboardingData.selectedProducts[trackingType] === product.name;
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
                                  onClick={() => {
                                    updateData({
                                      selectedProducts: {
                                        ...onboardingData.selectedProducts,
                                        [trackingType]: onboardingData.selectedProducts[trackingType] === product.name ? '' : product.name,
                                      },
                                    });
                                  }}
                                  variant={isSelected ? 'secondary' : 'default'}
                              >
                                  {isSelected ? 'Selected' : 'Select'}
                              </Button>
                          </CardFooter>
                        </Card>
                      )
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      );
      break;
    case 7:
      CurrentStep = (
        <motion.div
          {...motionProps}
          key="step-7"
          className="flex flex-col items-center justify-center"
        >
          <div className="relative mb-8">
            <div className="absolute -inset-4 animate-pulse">
              <div className="w-full h-full max-w-sm mx-auto lg:mx-0 opacity-30 blur-2xl bg-gradient-to-r from-yellow-400 via-green-300 to-blue-400"></div>
            </div>
            <Logo className="w-24 h-24 text-foreground relative animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold mb-4 font-headline">
            Crafting your Gemini Gem...
          </h2>
          <p className="text-foreground/80">
            Personalizing your wellness advice.
          </p>
        </motion.div>
      );
      break;
    default:
      CurrentStep = null;
      break;
  }

  const handleNextClick = () => {
    if (isPending) return;

    if (step === 3) {
      handleMedicationNext();
    } else if (step === 4) {
      handleHealthGoalsNext();
    } else if (step === 6) {
      setStep(7);
      handleGenerateGem();
    } else {
      goNext();
    }
  };

  return (
    <div className="container py-8 md:py-16">
      {showConfetti && (
        <Confetti
          width={windowSize.width}
          height={windowSize.height}
          recycle={false}
          numberOfPieces={50}
          confettiSource={confettiSource ?? undefined}
        />
      )}
      <div className="max-w-4xl mx-auto">
        <Progress value={(step / totalSteps) * 100} className="mb-8" />
        <div className="text-center min-h-[350px] flex flex-col justify-center">
          <AnimatePresence mode="wait">{CurrentStep}</AnimatePresence>
        </div>

        {step < totalSteps && (
          <div className="flex justify-between items-center mt-8">
            <Button
              variant="ghost"
              onClick={goBack}
              disabled={step === 1 || isPending}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button onClick={handleNextClick} disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...
                </>
              ) : (
                "Next"
              )}{" "}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
