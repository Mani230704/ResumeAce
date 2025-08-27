"use server";

import { determineFollowUpQuestion, DetermineFollowUpQuestionInput } from "@/ai/flows/determine-follow-up-question";
import { polishWorkExperience, PolishWorkExperienceInput } from "@/ai/flows/polish-work-experience";

export async function getFollowUpQuestion(input: DetermineFollowUpQuestionInput) {
  const result = await determineFollowUpQuestion(input);
  return result;
}

export async function getPolishedDescription(input: PolishWorkExperienceInput) {
  const result = await polishWorkExperience(input);
  return result;
}
