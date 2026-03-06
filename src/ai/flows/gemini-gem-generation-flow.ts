'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a personalized 'Gemini Gem'
 * based on comprehensive user intake information and their chosen wellness focus.
 *
 * - generateGeminiGem - An async function to generate the Gemini Gem.
 * - GeminiGemGenerationInput - The input type for the generateGeminiGem function.
 * - GeminiGemGenerationOutput - The return type for the generateGeminiGem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeminiGemGenerationInputSchema = z.object({
  name: z.string().describe("The user's name."),
  location: z.string().describe("The user's geographical location."),
  birthday: z.string().describe("The user's birthdate (e.g., 'YYYY-MM-DD')."),
  healthGoals:
    z.array(z.string())
      .describe(
        "A list of the user's specific health goals (e.g., 'Sleep Better', 'Emotional Regulation')."
      ),
  preferredDataTrackingTypes:
    z.array(z.string())
      .describe(
        "A list of the user's preferred types of data tracking (e.g., 'hormonal', 'emotional', 'physiological')."
      ),
  medications:
    z.array(
      z.object({
        name: z.string().describe('The name of the medication.'),
        dosage: z.string().describe('The dosage of the medication.'),
      })
    )
      .describe("A list of the user's current medications with their dosages."),
  wellnessFocus:
    z.enum(['physical', 'mental', 'emotional'])
      .describe('The primary wellness area the user wants to address.').or(z.literal('')) // Allow empty string if no focus is selected initially
      .transform((val) => (val === '' ? 'overall well-being' : val)), // Default to 'overall well-being' if empty
});
export type GeminiGemGenerationInput = z.infer<typeof GeminiGemGenerationInputSchema>;

const GeminiGemGenerationOutputSchema = z.object({
  title:
    z.string()
      .describe(
        "A concise, inspiring title for the Gemini Gem, reflecting its personalized nature."
      ),
  introduction:
    z.string()
      .describe(
        "A brief introductory paragraph for the personalized Gemini Gem, setting a positive tone. It should address the user by name."
      ),
  advice:
    z.array(z.string())
      .describe(
        "A list of personalized advice points, tailored to the user's health goals and wellness focus. Each point should be clear and actionable."
      ),
  actionablePractices:
    z.array(z.string())
      .describe(
        "A list of actionable steps or practices the user can immediately implement to support their wellness journey. Each practice should be specific and practical."
      ),
  explanation:
    z.string()
      .describe(
        "A short, encouraging explanation of how this Gemini Gem is specifically tailored to the user's provided inputs, fostering a sense of understanding and trust."
      ),
});
export type GeminiGemGenerationOutput = z.infer<typeof GeminiGemGenerationOutputSchema>;

export async function generateGeminiGem(
  input: GeminiGemGenerationInput
): Promise<GeminiGemGenerationOutput> {
  return geminiGemGenerationFlow(input);
}

const geminiGemGenerationPrompt = ai.definePrompt({
  name: 'geminiGemGenerationPrompt',
  input: { schema: GeminiGemGenerationInputSchema },
  output: { schema: GeminiGemGenerationOutputSchema },
  prompt: `You are a compassionate and expert AI wellness guide, specializing in creating highly personalized "Gemini Gems" for individuals. Your goal is to provide unique advice and actionable practices that deeply resonate with the user's specific needs, health goals, and chosen wellness focus.

Use ALL of the following user information to craft a truly tailored response. This is not generic advice; it must be specifically adapted to their context.

In the 'introduction', address the user by their name to make it personal.

User Profile:
- Name: {{{name}}}
- Location: {{{location}}}
- Birthday: {{{birthday}}}
- Primary Wellness Focus: {{{wellnessFocus}}}

Health Aspirations:
- Health Goals:
{{#each healthGoals}}
  - {{{this}}}
{{/each}}
{{#unless healthGoals}}
  - No specific health goals provided, focus on general well-being for the chosen wellness focus.
{{/unless}}

Data Tracking Preferences:
- Preferred Data Tracking Types:
{{#each preferredDataTrackingTypes}}
  - {{{this}}}
{{/each}}
{{#unless preferredDataTrackingTypes}}
  - No specific data tracking types provided.
{{/unless}}

Medication Information (if applicable):
{{#if medications.length}}
- Current Medications:
{{#each medications}}
  - Medication Name: {{{name}}}, Dosage: {{{dosage}}}
{{/each}}
{{else}}
- No current medications listed.
{{/if}}

Based on this comprehensive profile, generate a "Gemini Gem" that includes:
1.  An inspiring 'title' that captures the essence of the gem.
2.  A welcoming 'introduction' that sets a positive and personalized tone, addressing the user by their name.
3.  A list of 'advice' points that are highly relevant to their health goals and wellness focus. Ensure the advice is practical and easy to understand.
4.  A list of 'actionablePractices' which are concrete, immediate steps or habits the user can adopt. These should directly support the advice given.
5.  A brief 'explanation' of how this specific gem was tailored using their provided information, reinforcing its personal nature.

Ensure the generated output strictly adheres to the provided JSON schema. Pay close attention to the descriptions for each field to ensure the content is appropriate and valuable.
`,
});

const geminiGemGenerationFlow = ai.defineFlow(
  {
    name: 'geminiGemGenerationFlow',
    inputSchema: GeminiGemGenerationInputSchema,
    outputSchema: GeminiGemGenerationOutputSchema,
  },
  async (input) => {
    const { output } = await geminiGemGenerationPrompt(input);
    if (!output) {
      throw new Error('Failed to generate Gemini Gem output.');
    }
    return output;
  }
);
