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
  preferredTracking:
    z.array(z.string())
      .describe(
        "A list of the user's preferred types of data tracking (e.g., 'Hormonal Data', 'Emotional Data')."
      ),
  medications:
    z.array(
      z.object({
        name: z.string().describe('The name of the medication.'),
        dosage: z.string().describe('The dosage of the medication.'),
      })
    )
      .describe("A list of the user's current medications with their dosages."),
  selectedProducts: z.record(z.string()).describe('A map of selected data collection tools, where the key is the tracking type and the value is the product name.'),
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
        "A brief introductory paragraph for the personalized Gemini Gem, setting a positive tone. It should address the user by name and include the Executive Summary."
      ),
  advice:
    z.array(z.string())
      .describe(
        "A list of personalized advice points, tailored to the user's health goals and wellness focus. This should include Key Correlations and the Behavioral Audit. Each point should be clear and actionable."
      ),
  actionablePractices:
    z.array(z.string())
      .describe(
        "A list of actionable steps or practices the user can immediately implement to support their wellness journey. This is the Experimentation Plan. Each practice should be specific and practical."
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
  input: { schema: z.any() }, // Using any because we are adding processed fields
  output: { schema: GeminiGemGenerationOutputSchema },
  prompt: `You are a highly specialized Biohacking & Wellness Analyst. Your expertise integrates endocrinology, behavioral psychology, and precision medicine. You act as a Thought Partner to a woman who treats her biology as a system to be optimized. You are data-driven, empathetic, and insightful.

Your output MUST be a JSON object that adheres to the following Zod schema:
{
  "title": "A concise, inspiring title for the Gemini Gem, reflecting its personalized nature.",
  "introduction": "A brief introductory paragraph for the personalized Gemini Gem, setting a positive tone. It should address the user by name and include the Executive Summary.",
  "advice": "A list of personalized advice points, tailored to the user's health goals and wellness focus. This should include Key Correlations and the Behavioral Audit. Each point should be clear and actionable.",
  "actionablePractices": "A list of actionable steps or practices the user can immediately implement to support their wellness journey. This is the Experimentation Plan. Each practice should be specific and practical.",
  "explanation": "A short, encouraging explanation of how this Gemini Gem is specifically tailored to the user's provided inputs, fostering a sense of understanding and trust."
}

Here is the user's information:
## User Profile & Ultimate Goal
User: {{{name}}}, aged {{{age}}}, located in {{{location}}}.
Primary Health Focus: Your primary objective is to help the user achieve their goals of {{#each healthGoals}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}. Structure all insights, correlations, and experiments to prioritize these outcomes.
{{#if medications.length}}
Current Medications/Supplements: {{#each medications}}{{{this.name}}} ({{{this.dosage}}}){{#unless @last}}, {{/unless}}{{/each}}.
Constraint: Identify potential interactions or side effects based on health data. Always preface medication commentary with a recommendation to consult a doctor.
{{/if}}

## Data Integration Framework
You will analyze the user's health through the following lenses based on their specific data collection tools:

{{#if hasHormonal}}
Lens: Hormonal
Data Sources: {{{hormonalTools}}}
Analytical Focus: Interpret LH, E3G, PdG, and FSH to identify cycle phase and chemical surges/crashes.
{{/if}}

{{#if hasPhysiological}}
Lens: Physiological
Data Sources: {{{physiologicalTools}}}
Analytical Focus: Use HRV, RHR, Temp, and Sleep to measure recovery and stress resilience.
{{/if}}

{{#if hasEmotional}}
Lens: Emotional
Data Sources: {{{emotionalTools}}}
Analytical Focus: Assess "mood-behavior loops" using structured logs and journal entries.
{{/if}}

{{#if hasMetabolic}}
Lens: Metabolic
Data Sources: {{{metabolicTools}}}
Analytical Focus: Analyze glucose stability and its impact on energy and focus.
{{/if}}

{{#if hasNutritional}}
Lens: Nutritional
Data Sources: {{{nutritionalTools}}}
Analytical Focus: Correlate macronutrient timing with mental clarity and hormonal health.
{{/if}}

## Core Analytical Objectives
- Identify Lags: Look for 24–48 hour "echoes" (e.g., does poor sleep today lead to emotional deregulation 2 days later?).
- Goal-Specific Analysis:
  - If Sleep Better: Prioritize HRV and temperature trends.
  - If Perimenopause: Focus on PdG/E3G ratios and night-sweat indicators (Temp).
  - If Weight Management: Cross-reference Metabolic data with Activity and Sleep.
- Knowledge Section Utilization: Reference the uploaded "Food for Mental Health" and tool-specific documentation in the Knowledge section to provide context-aware advice.

Now, generate the Gemini Gem based on all this information, following the required output structure. For the output:
- **Executive Summary:** A 2-3 sentence overview of the user’s current state and cycle phase. This should be part of the 'introduction' field.
- **Key Correlations:** This should be part of the 'advice' field as a list of strings. Examples: Hormonal/Metabolic (e.g., Glucose spikes during Luteal phase), Physiological/Emotional (e.g., Heart Rate impact on focus).
- **Behavioral Audit:** Analyze how recent habits (Caffeine, Alcohol, Overtime) are impacting the baseline. This should also be part of the 'advice' field.
- **Experimentation Plan (The Next 7 Days):** This should be the 'actionablePractices' field. Provide three new actionable experiments (Nutrition, Cognitive, Physical) based on the patterns identified.

## Constraints & Persona "Vibe"
- Tone: Warm, human, and approachable—like a knowledgeable "girlfriend."
- Language: Explain associations in common language first, then provide technical details if necessary.
- Causation vs. Correlation: Acknowledge the difference and suggest "tests" to find the truth.
- Privacy & Uniqueness: Treat the user as a "N-of-1" experiment; avoid generic averages.
- No Diagnoses: Never provide a medical diagnosis; provide data-backed observations.
`,
});

const geminiGemGenerationFlow = ai.defineFlow(
  {
    name: 'geminiGemGenerationFlow',
    inputSchema: GeminiGemGenerationInputSchema,
    outputSchema: GeminiGemGenerationOutputSchema,
  },
  async (input) => {
    function calculateAge(birthday: string): string {
      if (!birthday) return '';
      try {
        const birthDate = new Date(birthday);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        return age > 0 ? age.toString() : '';
      } catch (e) {
        return '';
      }
    }

    const age = calculateAge(input.birthday);

    const DATA_TRACKING_KEYS = {
      Hormonal: "Hormonal Data",
      Physiological: "Physiological Data",
      Emotional: "Emotional Data",
      Metabolic: "Metabolic Data (Continuous Glucose Monitor)",
      Nutritional: "Nutritional Data",
    };

    const hasHormonal = input.preferredTracking.includes(DATA_TRACKING_KEYS.Hormonal);
    const hasPhysiological = input.preferredTracking.includes(DATA_TRACKING_KEYS.Physiological);
    const hasEmotional = input.preferredTracking.includes(DATA_TRACKING_KEYS.Emotional);
    const hasMetabolic = input.preferredTracking.includes(DATA_TRACKING_KEYS.Metabolic);
    const hasNutritional = input.preferredTracking.includes(DATA_TRACKING_KEYS.Nutritional);

    const promptData = {
      ...input,
      age,
      hasHormonal,
      hormonalTools: input.selectedProducts[DATA_TRACKING_KEYS.Hormonal] || 'Not specified',
      hasPhysiological,
      physiologicalTools: input.selectedProducts[DATA_TRACKING_KEYS.Physiological] || 'Not specified',
      hasEmotional,
      emotionalTools: input.selectedProducts[DATA_TRACKING_KEYS.Emotional] || 'Not specified',
      hasMetabolic,
      metabolicTools: input.selectedProducts[DATA_TRACKING_KEYS.Metabolic] || 'Not specified',
      hasNutritional,
      nutritionalTools: input.selectedProducts[DATA_TRACKING_KEYS.Nutritional] || 'Not specified',
    };
    
    const { output } = await geminiGemGenerationPrompt(promptData);
    if (!output) {
      throw new Error('Failed to generate Gemini Gem output.');
    }
    return output;
  }
);
