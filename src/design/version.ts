/** App and design-system versions. Bump both in package.json / here and add a CHANGELOG.md entry on every release. */
declare const __APP_VERSION__: string;
export const APP_VERSION: string = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
export const DS_VERSION = '1.0.0';
