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
  prompt: `You are an expert wellness coach specializing in data-driven health management. Your task is to analyze a user's health goals and recommend relevant data tracking types from a predefined list.

Here are the user's health goals:
{{#each healthGoals}}- {{{this}}}
{{/each}}

Here is the list of available data tracking types:
- Hormonal Data
- Emotional Data
- Physiological Data (sleep, heart rate, and nervous system)
- Metabolic Data (Continuous Glucose Monitor)
- Nutritional Data

Based on the user's goals, provide a list of recommended data tracking types. Use the following logic for recommendations:
- If goal is "Sleep Better": recommend ["Physiological Data"].
- If goal is "Emotional Regulation": recommend ["Emotional Data", "Hormonal Data"].
- If goal is "Reduce Stress": recommend ["Physiological Data", "Hormonal Data"].
- If goal is "Improve Focus": recommend ["Physiological Data", "Hormonal Data"].
- If goal is "Perimenopause / Menopause symptom management": recommend ["Hormonal Data", "Physiological Data", "Emotional Data"].
- If goal is "Be more in control of my health": recommend ["Physiological Data", "Hormonal Data"].
- If goal is "Get pregnant": recommend ["Hormonal Data"].
- If goal is "Weight Management": recommend ["Hormonal Data", "Metabolic Data", "Nutritional Data"].

Combine the recommendations if the user has multiple goals, but do not include duplicate tracking types.

Respond with a JSON object containing a single field, 'recommendedTrackingTypes', which is an array of strings with the names of the recommended tracking types from the provided list.`,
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
