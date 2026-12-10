/**
 * Development status of a FinLARES capability, shown wherever the product is
 * described (Home architecture, About status table) so the pages cannot
 * contradict each other. Statuses follow the status table of the business
 * plan (Finance BP, section 1.1) and the code that exists in this repository.
 *
 * - operational: running today; its outputs are what this site shows.
 * - development: being built or prototyped; nothing of it is shown as output.
 * - vision: planned or long-term product direction; not built.
 */
export type CapabilityStatus = 'operational' | 'development' | 'vision';

export const CAPABILITY_STATUS_FA: Readonly<Record<CapabilityStatus, string>> = {
  operational: 'عملیاتی',
  development: 'در حال توسعه',
  vision: 'چشم‌انداز محصول',
};

export const CAPABILITY_STATUS_EN: Readonly<Record<CapabilityStatus, string>> = {
  operational: 'Operational',
  development: 'In Development',
  vision: 'Product Vision',
};
