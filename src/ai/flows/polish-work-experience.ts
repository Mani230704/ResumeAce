'use server';

/**
 * @fileOverview A flow to polish work experience descriptions to sound more professional.
 *
 * - polishWorkExperience - A function that polishes a work experience description.
 * - PolishWorkExperienceInput - The input type for the polishWorkExperience function.
 * - PolishWorkExperienceOutput - The return type for the polishWorkExperience function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PolishWorkExperienceInputSchema = z.object({
  description: z
    .string()
    .describe('A free-text description of a work experience.'),
});
export type PolishWorkExperienceInput = z.infer<typeof PolishWorkExperienceInputSchema>;

const PolishWorkExperienceOutputSchema = z.object({
  polishedDescription: z
    .string()
    .describe('A polished, professional version of the work experience description.'),
});
export type PolishWorkExperienceOutput = z.infer<typeof PolishWorkExperienceOutputSchema>;

export async function polishWorkExperience(
  input: PolishWorkExperienceInput
): Promise<PolishWorkExperienceOutput> {
  return polishWorkExperienceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'polishWorkExperiencePrompt',
  input: {schema: PolishWorkExperienceInputSchema},
  output: {schema: PolishWorkExperienceOutputSchema},
  prompt: `You are a resume expert. Polish the following work experience description to make it sound more professional and appealing to potential employers.\n\nDescription: {{{description}}}`,
});

const polishWorkExperienceFlow = ai.defineFlow(
  {
    name: 'polishWorkExperienceFlow',
    inputSchema: PolishWorkExperienceInputSchema,
    outputSchema: PolishWorkExperienceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
