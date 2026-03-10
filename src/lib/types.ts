import type { generateGeminiGem, medicationInputClarification, dataCollectionMethodRecommendation } from './actions';

export type OnboardingState = {
  name: string;
  location: string;
  birthday: string;
  healthGoals: string[];
  medications: Medication[];
  recommendedTracking: string[];
  preferredTracking: string[];
  wellnessFocus: 'physical' | 'mental' | 'emotional' | '';
  selectedProducts: { [key: string]: string };
};

export type Medication = {
  name: string;
  dosage: string;
  notes?: string;
  id?: number;
};

export type ClarifiedMeds = Awaited<ReturnType<typeof medicationInputClarification>>;

export type GeminiGem = Awaited<ReturnType<typeof generateGeminiGem>>;

export type StoredGem = GeminiGem & {
  id: string;
  date: string;
  isFavorite: boolean;
  userInput: OnboardingState;
};

export type DataCollectionRecommendation = Awaited<ReturnType<typeof dataCollectionMethodRecommendation>>['recommendations'][0];

export type SelectedDataCollection = {
    [key: string]: boolean;
}
