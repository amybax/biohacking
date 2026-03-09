'use server';
/**
 * @fileOverview A Genkit flow for recommending data tracking types based on user health goals.
 *
 * - recommendedDataTracking - A function that analyzes user health goals and recommends relevant data tracking types.
 * - RecommendedDataTrackingInput - The input type for the recommendedDataTracking function.
 * - RecommendedDataTrackingOutput - The return type for the recommendedDataTracking function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendedDataTrackingInputSchema = z.object({
  healthGoals: z
    .array(z.string())
    .describe('A list of health goals selected by the user, e.g., "Sleep Better", "Emotional Regulation", "Increase Energy Levels".'),
});
export type RecommendedDataTrackingInput = z.infer<typeof RecommendedDataTrackingInputSchema>;

const RecommendedDataTrackingOutputSchema = z.object({
  recommendedTrackingTypes: z
    .array(z.string())
    .describe('A list of data tracking types recommended based on the provided health goals.'),
});
export type RecommendedDataTrackingOutput = z.infer<typeof RecommendedDataTrackingOutputSchema>;

export async function recommendedDataTracking(
  input: RecommendedDataTrackingInput
): Promise<RecommendedDataTrackingOutput> {
  return recommendedDataTrackingFlow(input);
}

const recommendDataTrackingPrompt = ai.definePrompt({
  name: 'recommendDataTrackingPrompt',
  input: {schema: RecommendedDataTrackingInputSchema},
  output: {schema: RecommendedDataTrackingOutputSchema},
  prompt: `You are an AI assistant that provides data tracking recommendations based on health goals. Your task is to analyze a user's health goals and recommend relevant data tracking types. You must follow these rules exactly.

1. The user's health goals are provided under "User Health Goals".
2. You must use the following strict mapping to determine recommendations. Do not add any recommendations not listed here.
- If a goal is "Sleep Better", you must recommend ["Physiological Data (sleep, heart rate, and nervous system)"].
- If a goal is "Emotional Regulation", you must recommend ["Emotional Data", "Hormonal Data"].
- If a goal is "Reduce Stress", you must recommend ["Physiological Data (sleep, heart rate, and nervous system)", "Hormonal Data"].
- If a goal is "Improve Focus", you must recommend ["Physiological Data (sleep, heart rate, and nervous system)", "Hormonal Data"].
- If a goal is "Perimenopause / Menopause symptom management", you must recommend ["Hormonal Data", "Physiological Data (sleep, heart rate, and nervous system)", "Emotional Data"].
- If a goal is "Be more in control of my health", you must recommend ["Physiological Data (sleep, heart rate, and nervous system)", "Hormonal Data"].
- If a goal is "Get pregnant", you must recommend ["Hormonal Data"].
- If a goal is "Weight Management", you must recommend ["Hormonal Data", "Metabolic Data (Continuous Glucose Monitor)", "Nutritional Data"].
3. Combine all recommendations for all user goals.
4. Remove any duplicates from the final list.
5. Return a JSON object with a 'recommendedTrackingTypes' field, which is an array of the final recommended tracking types.

User Health Goals:
{{#each healthGoals}}- {{{this}}}
{{/each}}`,
});

const recommendedDataTrackingFlow = ai.defineFlow(
  {
    name: 'recommendedDataTrackingFlow',
    inputSchema: RecommendedDataTrackingInputSchema,
    outputSchema: RecommendedDataTrackingOutputSchema,
  },
  async input => {
    const {output} = await recommendDataTrackingPrompt(input);
    return output!;
  }
);
