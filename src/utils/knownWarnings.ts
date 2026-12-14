/**
 * Hides known third-party warnings that we cannot fix in this repo. Development only.
 *
 * @gorhom/bottom-sheet 5.2.14 (latest at the time of writing) passes dependency arrays
 * to Reanimated hooks. Reanimated 4 ignores them on native and warns once per call site,
 * which floods the terminal. Behaviour is unaffected. Remove an entry when the library
 * that causes it is fixed.
 */
const KNOWN_WARNINGS = ['Dependencies should only be used on the web and are always ignored on native'];

if (__DEV__) {
  const warn = console.warn;
  console.warn = (...args: unknown[]) => {
    const first = args[0];
    if (typeof first === 'string' && KNOWN_WARNINGS.some((known) => first.includes(known))) return;
    warn(...args);
  };
}
