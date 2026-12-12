import raw from "./generated/outputs.json";
import type { AiOutputs } from "./prompts";

export const ai = raw as unknown as AiOutputs;
