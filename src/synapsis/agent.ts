import { createOpenAIAgentAdapter } from "@synapsis/openai";

export function createConfiguredOpenAIAgent(options: {
  apiKey: string;
  model: string;
}) {
  return createOpenAIAgentAdapter({
    apiKey: options.apiKey,
    model: options.model,
  });
}

