'use server';

import { medicationInputClarification as medicationInputClarificationFlow } from '@/ai/flows/medication-input-clarification';
import type { MedicationInputClarificationInput } from '@/ai/flows/medication-input-clarification';

import { recommendedDataTracking as recommendedDataTrackingFlow } from '@/ai/flows/recommended-data-tracking';
import type { RecommendedDataTrackingInput } from '@/ai/flows/recommended-data-tracking';

import { generateGeminiGem as generateGeminiGemFlow } from '@/ai/flows/gemini-gem-generation-flow';
import type { GeminiGemGenerationInput } from '@/ai/flows/gemini-gem-generation-flow';

import { dataCollectionMethodRecommendation as dataCollectionMethodRecommendationFlow } from '@/ai/flows/data-collection-method-recommendation-flow';
import type { DataCollectionMethodRecommendationInput } from '@/ai/flows/data-collection-method-recommendation-flow';

export async function medicationInputClarification(input: MedicationInputClarificationInput) {
    return await medicationInputClarificationFlow(input);
}

export async function recommendedDataTracking(input: RecommendedDataTrackingInput) {
    return await recommendedDataTrackingFlow(input);
}

export async function generateGeminiGem(input: GeminiGemGenerationInput) {
    return await generateGeminiGemFlow(input);
}

export async function dataCollectionMethodRecommendation(input: DataCollectionMethodRecommendationInput) {
    return await dataCollectionMethodRecommendationFlow(input);
}
