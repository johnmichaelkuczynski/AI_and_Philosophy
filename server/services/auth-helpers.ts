import type { User } from "@shared/schema";

export function isAdmin(user: User | null): boolean {
  if (!user) return false;
  return user.username === 'jmkuczynski' || user.email === 'jmkuczynski@yahoo.com';
}

export function canAccessFeature(user: User | null, creditCost: number): boolean {
  if (!user) return false;
  if (isAdmin(user)) return true;
  return user.credits >= creditCost;
}

export function getPreviewText(text: string, wordLimit: number = 200): string {
  const words = text.split(/\s+/);
  if (words.length <= wordLimit) return text;
  
  return words.slice(0, wordLimit).join(' ') + '...\n\n[PREVIEW - To see the complete content, kindly register and buy credits to continue using our AI features.]';
}