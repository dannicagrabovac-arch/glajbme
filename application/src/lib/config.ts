import Constants from 'expo-constants';

/**
 * Adresa backenda.
 * 1. EXPO_PUBLIC_API_URL (npr. http://192.168.1.5:8080) ako je postavljena.
 * 2. Inace isti host kao Metro (hostUri). Metro prosledjuje /api i /uploads na server
 *    na portu 8080 (vidi metro.config.js), pa radi i preko Expo tunela.
 */
function origin(): string {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env.replace(/\/+$/, '');

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const secure = /\.exp\.direct$|\.ngrok/.test(hostUri.split(':')[0]);
    return `${secure ? 'https' : 'http'}://${hostUri}`;
  }
  return 'http://localhost:8080';
}

export const SERVER_ORIGIN = origin();
export const API_URL = `${SERVER_ORIGIN}/api/v1`;

/** Pretvara "/uploads/x.jpg" iz baze u punu adresu slike. */
export function slikaUrl(putanja?: string | null): string | undefined {
  if (!putanja) return undefined;
  return /^https?:/.test(putanja) ? putanja : `${SERVER_ORIGIN}${putanja}`;
}
