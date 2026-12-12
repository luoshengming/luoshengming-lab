import { analyzeRegex, type RegexInput } from './regex.ts';

self.onmessage = ({ data }: MessageEvent<RegexInput>) => {
  self.postMessage(analyzeRegex(data));
};
