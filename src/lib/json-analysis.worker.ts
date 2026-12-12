import type { AnalyzeJsonOptions, JsonAnalysis } from './json-format.ts';
import { analyzeJson } from './json-tool.ts';

interface AnalyzeRequest {
  id: number;
  input: string;
  options: AnalyzeJsonOptions;
}

interface AnalyzeResponse {
  id: number;
  result?: JsonAnalysis;
  error?: string;
}

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<AnalyzeRequest>) => void) | null;
  postMessage(message: AnalyzeResponse): void;
};

scope.onmessage = (event) => {
  const { id, input, options } = event.data;
  try {
    scope.postMessage({ id, result: analyzeJson(input, options) });
  } catch (error) {
    scope.postMessage({
      id,
      error: error instanceof Error ? error.message : '解析失败',
    });
  }
};
