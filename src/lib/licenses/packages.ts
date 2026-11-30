/**
 * Installed packages and their licences, as written by scripts/generate-licenses.mjs.
 * The copyright dialog loads the list from the static file, so it is not bundled.
 */
export const PACKAGES_URL = '/licenses/third-party-packages.json';

export interface ThirdPartyPackage {
  name: string;
  version: string;
  license: string;
  author: string | null;
  homepage: string | null;
}

/** Licence groups, the largest first, then by licence name. */
export function groupByLicense(packages: ThirdPartyPackage[]): [string, ThirdPartyPackage[]][] {
  const groups: Record<string, ThirdPartyPackage[]> = {};
  for (const pkg of packages) {
    (groups[pkg.license] ??= []).push(pkg);
  }
  return Object.entries(groups).sort(
    ([a, itemsA], [b, itemsB]) => itemsB.length - itemsA.length || a.localeCompare(b)
  );
}
