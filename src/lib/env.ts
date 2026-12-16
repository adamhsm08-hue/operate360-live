export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function clerkPublishableKey(): string {
  return (
    process.env.CLERK_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ||
    ""
  );
}

export function hasClerk(): boolean {
  return Boolean(clerkPublishableKey() && process.env.CLERK_SECRET_KEY?.trim());
}

export function isSampleMode(): boolean {
  return !hasDatabase() || !hasClerk();
}
