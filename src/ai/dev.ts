import { config } from 'dotenv';
config();

import '@/ai/flows/medication-input-clarification.ts';
import '@/ai/flows/recommended-data-tracking.ts';
import '@/ai/flows/data-collection-method-recommendation-flow.ts';
import '@/ai/flows/gemini-gem-generation-flow.ts';