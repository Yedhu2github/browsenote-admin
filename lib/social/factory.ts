import { XProvider } from './providers/x';
import { LinkedInProvider } from './providers/linkedin';
import { SocialProvider } from './types';

const providers: Record<string, SocialProvider> = {
  x: new XProvider(),
  linkedin: new LinkedInProvider(),
};

export function getSocialProvider(id: string): SocialProvider {
  const provider = providers[id.toLowerCase()];
  if (!provider) throw new Error(`Provider ${id} not supported`);
  return provider;
}

export function getAllSocialProviders(): SocialProvider[] {
  return Object.values(providers);
}
