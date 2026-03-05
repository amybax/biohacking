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
  prompt: `You are an expert wellness coach specializing in data-driven health management. Your task is to analyze a user's health goals and recommend relevant data tracking types that can help them achieve those goals. Think broadly about what types of data would be beneficial to track.

Here are the user's health goals:
{{#each healthGoals}}- {{{this}}}
{{/each}}

Based on these goals, provide a list of data tracking types that would be most beneficial for the user to monitor. Respond with a JSON object containing a single field, 'recommendedTrackingTypes', which is an array of strings. Each string should be a concise name for a data tracking type (e.g., "Sleep Tracking", "Mood Journaling", "Heart Rate Variability").`,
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
