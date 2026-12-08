export const HOST: string;
export const KEY: string;
export const KEY_LOCATION: string;
export const ENDPOINT: string;
export function buildPayload(urls: readonly string[]): {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};
export function parseSitemap(xml: string): string[];
