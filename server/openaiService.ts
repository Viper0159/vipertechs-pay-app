/**
 * OpenAI integration service for generating personalized payment prompts.
 * Generates concise, professional payment request messages under 160 characters.
 */

import { invokeLLM } from "./_core/llm";

export interface PromptGenerationRequest {
  amount: number;
  contextData: string;
  tone?: "professional" | "friendly" | "formal";
  merchantName?: string;
}

export interface PromptGenerationResponse {
  message: string;
  characterCount: number;
  isValid: boolean;
}

const MAX_CHARACTERS = 160;

/**
 * Generate a personalized payment request message using OpenAI.
 * The message is constrained to 160 characters as required by mobile money APIs.
 */
export async function generatePaymentPrompt(
  request: PromptGenerationRequest
): Promise<PromptGenerationResponse> {
  try {
    const tone = request.tone || "professional";
    const merchantName = request.merchantName || "VIPERTECHS";

    const systemPrompt = `You are a professional payment prompt generator for a mobile money payment platform in Kenya.
Your task is to generate a concise, polite payment request message that will be displayed to customers on their phone.
The message MUST be under ${MAX_CHARACTERS} characters, including spaces and punctuation.
The message should be a single sentence and contain only the message text, nothing else.
Do not include any explanations, quotes, or additional text.`;

    const userPrompt = `Generate a payment request message for KES ${request.amount} for "${request.contextData}".
The merchant is ${merchantName}.
The tone should be ${tone}.
Remember: The message must be under ${MAX_CHARACTERS} characters.`;

    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content;
    const generatedMessage = typeof content === "string" ? content.trim() : "";

    // Validate the generated message
    if (!generatedMessage) {
      return getFallbackMessage(request.amount, request.contextData);
    }

    // Check character count
    if (generatedMessage.length > MAX_CHARACTERS) {
      // Try to truncate gracefully
      const truncated = generatedMessage.substring(0, MAX_CHARACTERS - 3) + "...";
      return {
        message: truncated,
        characterCount: truncated.length,
        isValid: true,
      };
    }

    return {
      message: generatedMessage,
      characterCount: generatedMessage.length,
      isValid: true,
    };
  } catch (error) {
    console.error("[OpenAI] Error generating prompt:", error);
    // Return fallback message on error
    return getFallbackMessage(request.amount, request.contextData);
  }
}

/**
 * Generate a fallback message when OpenAI is unavailable.
 */
function getFallbackMessage(amount: number, contextData: string): PromptGenerationResponse {
  let message = `Payment request for KES ${amount}`;

  if (contextData && contextData.length > 0) {
    const remaining = MAX_CHARACTERS - message.length - 4; // -4 for " - "
    if (remaining > 10) {
      const truncatedContext = contextData.substring(0, remaining);
      message = `${message} - ${truncatedContext}`;
    }
  }

  // Ensure message is under limit
  if (message.length > MAX_CHARACTERS) {
    message = message.substring(0, MAX_CHARACTERS - 3) + "...";
  }

  return {
    message,
    characterCount: message.length,
    isValid: true,
  };
}

/**
 * Validate that a message is under the character limit.
 */
export function validatePromptLength(message: string): boolean {
  return message.length <= MAX_CHARACTERS;
}

/**
 * Get the maximum allowed character count for payment prompts.
 */
export function getMaxPromptLength(): number {
  return MAX_CHARACTERS;
}
