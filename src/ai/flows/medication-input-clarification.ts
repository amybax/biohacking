'use server';
/**
 * @fileOverview This file implements a Genkit flow for clarifying user-provided medication input.
 *
 * - medicationInputClarification - A function that handles the medication input clarification process.
 * - MedicationInputClarificationInput - The input type for the medicationInputClarification function.
 * - MedicationInputClarificationOutput - The return type for the medicationInputClarification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MedicationInputClarificationInputSchema = z.object({
  medicationInput: z.string().describe('Raw text input from the user describing their medications.'),
});
export type MedicationInputClarificationInput = z.infer<typeof MedicationInputClarificationInputSchema>;

const MedicationOutputItemSchema = z.object({
  name: z.string().describe('The identified medication name.'),
  dosage: z.string().describe('The identified dosage for the medication.'),
  notes: z.string().optional().describe('Any ambiguities or notes that require clarification for this specific medication.'),
});

const MedicationInputClarificationOutputSchema = z.object({
  clarificationNeeded: z.boolean().describe('True if any part of the medication input requires clarification (e.g., ambiguous name, unclear dosage); otherwise, false.'),
  medications: z.array(MedicationOutputItemSchema).describe('An array of parsed medications, including their name, dosage, and any clarification notes if needed.'),
});
export type MedicationInputClarificationOutput = z.infer<typeof MedicationInputClarificationOutputSchema>;

export async function medicationInputClarification(input: MedicationInputClarificationInput): Promise<MedicationInputClarificationOutput> {
  return medicationInputClarificationFlow(input);
}

const clarifyMedicationPrompt = ai.definePrompt({
  name: 'clarifyMedicationPrompt',
  input: { schema: MedicationInputClarificationInputSchema },
  output: { schema: MedicationInputClarificationOutputSchema },
  prompt: `You are an AI assistant specialized in parsing medication information. Your task is to extract medication names and dosages from the user's raw input. If you identify any ambiguities, missing information, or uncertainties regarding a medication name or its dosage, mark it for clarification.

Instructions:
1. Parse each distinct medication and its associated dosage.
2. Intelligently interpret common dosage shorthands. For example, "x2", "x2 daily", or "x2/day" should be interpreted as "two times a day" or a similar clear dosage. Do not flag these for clarification.
3. If a medication name or dosage is unclear, ambiguous, or requires more detail (e.g., "some pills" or "take as needed" without a specific amount), set the 'notes' field for that specific medication with a friendly, clear question asking for the missing information. For instance, if dosage is missing, ask "What is the dosage for this medication?".
4. If all medications and dosages are clearly understood, set 'clarificationNeeded' to false and ensure the 'notes' fields are empty or omitted.
5. If any single medication requires clarification, set 'clarificationNeeded' to true.

Here is the user's medication input:
{{{medicationInput}}}`,
});

const medicationInputClarificationFlow = ai.defineFlow(
  {
    name: 'medicationInputClarificationFlow',
    inputSchema: MedicationInputClarificationInputSchema,
    outputSchema: MedicationInputClarificationOutputSchema,
  },
  async (input) => {
    const { output } = await clarifyMedicationPrompt(input);
    return output!;
  }
);
