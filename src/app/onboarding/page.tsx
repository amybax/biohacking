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
  Info,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/components/Logo";
import Confetti from "react-confetti";
import { Badge } from "@/components/ui/badge";
import {
  generateGeminiGem,
  medicationInputClarification,
  recommendedDataTracking,
} from "@/lib/actions";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Image from "next/image";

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
  const [
    confettiSource,
    setConfettiSource,
  ] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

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

    const birthdayCandidates = [
      new Date(currentYear - 1, month - 1, day),
      new Date(currentYear, month - 1, day),
      new Date(currentYear + 1, month - 1, day),
    ];

    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    let message: string | null = null;
    for (const bday of birthdayCandidates) {
      const diff = bday.getTime() - today.getTime();
      if (diff > 0 && diff <= thirtyDaysMs) {
        message = "Happy (almost) Birthday!";
        break;
      }
      if (diff < 0 && diff >= -thirtyDaysMs) {
        message = "Happy (belated) Birthday!";
        break;
      }
    }

    setBirthdayMessage(message);
    if (message) {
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
      if (onboardingData.healthGoals.length > 0) {
        try {
          const { recommendedTrackingTypes } = await recommendedDataTracking({
            healthGoals: onboardingData.healthGoals,
          });
          updateData({ 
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
        updateData({ recommendedTracking: [], preferredTracking: [] });
      }
      goNext();
    });
  };

  const handleMedClarificationChange = (
    index: number,
    field: "name" | "dosage",
    value: string
  ) => {
    const newMeds = [...medicationClarificationEdits];
    newMeds[index] = { ...newMeds[index], [field]: value };
    setMedicationClarificationEdits(newMeds);
  };
  
  const handleDeleteClarifiedMed = (indexToDelete: number) => {
    setMedicationClarificationEdits(prev => prev.filter((_, i) => i !== indexToDelete));
    setClarifiedMeds(prev => {
      if (!prev) {
        return null;
      }
      return {
        ...prev,
        medications: prev.medications.filter((_, i) => i !== indexToDelete)
      };
    });
  };

  const handleMedicationNext = () => {
    if (clarifiedMeds) {
      updateData({ medications: medicationClarificationEdits });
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
          if (result.clarificationNeeded) {
            setClarifiedMeds(result);
            setMedicationClarificationEdits(result.medications);
          } else {
            updateData({ medications: result.medications });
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

  const CurrentStep = useMemo(() => {
    const motionProps = {
      initial: { opacity: 0, y: 20 },
      animate: { opacity: 1, y: 0 },
      exit: { opacity: 0, y: -20 },
      transition: { duration: 0.3 },
    };

    switch (step) {
      case 1:
        return (
          <motion.div {...motionProps} key={1}>
            <h1 className="text-3xl font-bold mb-2 font-headline">
              Welcome to Aura Ascent
            </h1>
            <p className="text-foreground/80 mb-6">
              Let's begin your personalized wellness journey
            </p>
            <p className="text-foreground/80 mb-6 max-w-2xl mx-auto">
              I'm going to ask you a few questions to understand what your
              wellness goals are to determine what information we will want to
              track. This will empower you to know your body better and we'll
              work together to help you achieve your goals.
            </p>
          </motion.div>
        );
      case 2:
        return (
          <motion.div {...motionProps} key={2}>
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
                  What's your Birthday?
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
      case 3:
        return (
          <motion.div {...motionProps} key={3}>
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
            </div>
          </motion.div>
        );
      case 4:
        return (
          <motion.div {...motionProps} key={4}>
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
                {medicationClarificationEdits.map((med, index) => {
                  const note = clarifiedMeds.medications[index]?.notes;
                  const isDosageNote = !!note?.toLowerCase().includes("dosage");
                  const isNameNote = !!note && !isDosageNote;

                  return (
                    <Card key={index} className="relative group">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                        onClick={() => handleDeleteClarifiedMed(index)}
                        aria-label="Delete medication"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <CardContent className="pt-6 space-y-4">
                        <div>
                          <Label htmlFor={`med-name-${index}`}>
                            Medication Name
                          </Label>
                          <Input
                            id={`med-name-${index}`}
                            value={med.name}
                            onChange={(e) =>
                              handleMedClarificationChange(
                                index,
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
                          <Label htmlFor={`med-dosage-${index}`}>Dosage</Label>
                          <Input
                            id={`med-dosage-${index}`}
                            value={med.dosage}
                            placeholder="e.g., 250mg daily"
                            onChange={(e) =>
                              handleMedClarificationChange(
                                index,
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
                    <Button variant="link" className="text-sm text-muted-foreground p-0 h-auto" onClick={() => setClarifiedMeds(null)}>
                        Want to start over?
                    </Button>
                    <p className="text-sm text-muted-foreground">
                    Click "Next" to confirm.
                    </p>
                </div>
              </div>
            ) : (
              <Textarea
                placeholder="List your medications here..."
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
      case 5:
        return (
            <motion.div {...motionProps} key={5}>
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
                    <Label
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
                      <span>{type}</span>
                      {isRecommended && (
                        <Badge variant="secondary" className="font-normal">Recommended</Badge>
                      )}
                    </Label>
                  );
                })}
              </div>
            </motion.div>
        );
      case 6:
        return (
          <motion.div {...motionProps} key={6}>
            <h2 className="text-2xl font-bold mb-6 font-headline">
              Select Your Data Collection Tools
            </h2>
            <p className="text-foreground/80 mb-8 max-w-2xl mx-auto">
              Choose one tool for each data type you've selected. Click the
              info icon to learn more.
            </p>
            <div className="space-y-8 max-w-5xl mx-auto text-left">
              {onboardingData.preferredTracking.map((trackingType) => (
                <div key={trackingType}>
                  <h3 className="text-xl font-semibold mb-4">
                    {trackingType}
                  </h3>
                  <RadioGroup
                    value={onboardingData.selectedProducts[trackingType]}
                    onValueChange={(value) => {
                      updateData({
                        selectedProducts: {
                          ...onboardingData.selectedProducts,
                          [trackingType]: value,
                        },
                      });
                    }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                  >
                    {(DATA_COLLECTION_PRODUCTS[trackingType] || []).map(
                      (product) => (
                        <Label
                          key={product.name}
                          htmlFor={`${trackingType}-${product.name}`}
                          className="cursor-pointer"
                        >
                          <RadioGroupItem
                            value={product.name}
                            id={`${trackingType}-${product.name}`}
                            className="sr-only"
                          />
                          <Card
                            className={cn(
                              "h-full transition-all hover:border-accent",
                              onboardingData.selectedProducts[
                                trackingType
                              ] === product.name
                                ? "border-accent ring-2 ring-accent"
                                : "border-border"
                            )}
                          >
                            <CardHeader className="flex-row items-start gap-4 space-y-0">
                              <div className="relative w-20 h-20 flex-shrink-0">
                                <Image
                                  src={product.imageUrl}
                                  alt={product.name}
                                  fill
                                  sizes="80px"
                                  className="object-cover rounded-md"
                                  data-ai-hint={product.imageHint}
                                />
                              </div>
                              <div className="flex-grow space-y-1">
                                <CardTitle className="text-lg">
                                  {product.name}
                                </CardTitle>
                                {product.tags &&
                                  product.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-1">
                                      {product.tags.map((tag) => (
                                        <Badge key={tag} variant="secondary">
                                          {tag}
                                        </Badge>
                                      ))}
                                    </div>
                                  )}
                              </div>
                              <a
                                href={product.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-muted-foreground hover:text-accent-foreground z-10"
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Learn more about ${product.name}`}
                              >
                                <Info className="h-5 w-5" />
                              </a>
                            </CardHeader>
                            <CardContent>
                              <div className="text-sm space-y-2">
                                {product.price && (
                                  <p>
                                    <span className="font-semibold">
                                      Price:
                                    </span>{" "}
                                    {product.price}
                                  </p>
                                )}
                                {product.monthlyCost && (
                                  <p>
                                    <span className="font-semibold">
                                      Subscription:
                                    </span>{" "}
                                    {product.monthlyCost}
                                  </p>
                                )}
                                {product.notes && (
                                  <p className="text-xs text-muted-foreground">
                                    {product.notes}
                                  </p>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        </Label>
                      )
                    )}
                  </RadioGroup>
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 7:
        return (
          <motion.div
            {...motionProps}
            key={7}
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
      default:
        return null;
    }
  }, [
    step,
    onboardingData,
    clarifiedMeds,
    toast,
    birthdayMessage,
    medicationClarificationEdits,
  ]);

  const handleNextClick = () => {
    if (isPending) return;

    if (step === 3) {
      handleHealthGoalsNext();
    } else if (step === 4) {
      handleMedicationNext();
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
