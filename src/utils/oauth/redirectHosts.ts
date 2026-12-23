/** redirect_uri のホスト（重複なし）。URL として読めないものは除く */
export function redirectHostsOf(redirectUris: string[]): string[] {
  const hosts = redirectUris.flatMap((uri) => {
    try {
      return [new URL(uri).host];
    } catch {
      return [];
    }
  });
  return [...new Set(hosts)];
}
