'use server';
/**
 * @fileOverview This file defines a Genkit flow to determine the appropriate follow-up question based on the user's response.
 *
 * - determineFollowUpQuestion - A function that takes a user's answer and the current context, and returns a relevant follow-up question.
 * - DetermineFollowUpQuestionInput - The input type for the determineFollowUpQuestion function.
 * - DetermineFollowUpQuestionOutput - The return type for the determineFollowUpQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetermineFollowUpQuestionInputSchema = z.object({
  userInput: z
    .string()
    .describe('The user input that needs follow-up questions.'),
  currentQuestion: z.string().describe('The current question being asked.'),
  jobTitle: z.string().optional().describe('The job title, if known.'),
  company: z.string().optional().describe('The company, if known.'),
  yearsOfExperience:
    z.number().optional().describe('Years of experience, if known.'),
  toolsUsed: z.string().optional().describe('Tools or machines used, if known.'),
});
export type DetermineFollowUpQuestionInput = z.infer<
  typeof DetermineFollowUpQuestionInputSchema
>;

const DetermineFollowUpQuestionOutputSchema = z.object({
  followUpQuestion:
    z.string().describe('The next question to ask the user.'),
});
export type DetermineFollowUpQuestionOutput = z.infer<
  typeof DetermineFollowUpQuestionOutputSchema
>;

export async function determineFollowUpQuestion(
  input: DetermineFollowUpQuestionInput
): Promise<DetermineFollowUpQuestionOutput> {
  return determineFollowUpQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'determineFollowUpQuestionPrompt',
  input: {schema: DetermineFollowUpQuestionInputSchema},
  output: {schema: DetermineFollowUpQuestionOutputSchema},
  prompt: `You are a helpful assistant that is helping a user build a resume.
  You have just asked the user the following question: {{{currentQuestion}}}
  The user responded with: {{{userInput}}}.

  Based on the user's answer, determine the next best question to ask the user to gain more information about their work experience.

  Here is some context about the user's job, if known:
  Job Title: {{{jobTitle}}}
  Company: {{{company}}}
  Years of Experience: {{{yearsOfExperience}}}
  Tools Used: {{{toolsUsed}}}

  If the user's answer is vague or incomplete, ask a follow-up question to extract more details about their experience.

  Examples of vague answers:
  * \"I worked there for a while.\"
  * \"I did some stuff.\"
  * \"I delivered things.\"

  If you already have enough information, respond with \"DONE\".

  Output the next question to ask the user in the followUpQuestion field.
  `,
});

const determineFollowUpQuestionFlow = ai.defineFlow(
  {
    name: 'determineFollowUpQuestionFlow',
    inputSchema: DetermineFollowUpQuestionInputSchema,
    outputSchema: DetermineFollowUpQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
