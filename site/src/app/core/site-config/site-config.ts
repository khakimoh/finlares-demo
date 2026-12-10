/**
 * Site constants. Every optional value is either a verified fact supplied by the
 * project owner or `null`; `null` means the element is not rendered at all.
 * Never put secrets here (the file is public).
 */
export interface SiteConfig {
  /** Contact e-mail (source: FinLARES introduction document, contact section). */
  readonly contactEmail: string | null;
  /** Name of the team representative (same source). */
  readonly contactName: string | null;
  /** Mobile number; withheld until the owner approves publishing it. */
  readonly contactPhone: string | null;
  /** Public Telegram channel URL; withheld until the owner confirms one. */
  readonly telegramUrl: string | null;
  /** Asset ids featured on Home, in order; unknown ids are skipped. */
  readonly featuredAssets: readonly string[];
  /** Source repository (public link). */
  readonly repositoryUrl: string | null;
}

export const SITE_CONFIG: SiteConfig = {
  contactEmail: 'mimkhaki+quera@gmail.com',
  contactName: 'محمد خاکی',
  contactPhone: null,
  telegramUrl: null,
  featuredAssets: ['btc-usd', 'gc-f', 'cl-f'],
  repositoryUrl: null,
};
