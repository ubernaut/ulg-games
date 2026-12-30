// Node ESM loader hook so `node --test` resolves Vite aliases (`@ulg`, `@ulg-core`, `@peercompute`, etc.)
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const ULG2_ROOT = '/home/cos/.cache/ulg-worktrees/ulg2';
const PEERCOMPUTE_PKG = '/home/cos/projects/peercompute/peercompute/src/peercompute';

const ALIAS_PREFIXES = [
  ['@ulg-core/', join(ULG2_ROOT, 'ulg-core') + '/'],
  ['@ulg-view/', join(ULG2_ROOT, 'ulg-view') + '/'],
  ['@ulg-gpu-abi/', join(ULG2_ROOT, 'ulg-gpu-abi') + '/'],
  ['@ulg/', ULG2_ROOT + '/'],
  ['@peercompute/', PEERCOMPUTE_PKG + '/']
];

const EXACT_ALIASES = new Map([
  ['peercompute/core', join(PEERCOMPUTE_PKG, 'core.js')],
  ['peercompute/inference', join(PEERCOMPUTE_PKG, 'inference.js')]
]);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (EXACT_ALIASES.has(specifier)) {
      return nextResolve(pathToFileURL(EXACT_ALIASES.get(specifier)).href, context);
    }
    for (const [prefix, target] of ALIAS_PREFIXES) {
      if (specifier.startsWith(prefix)) {
        const rest = specifier.slice(prefix.length);
        return nextResolve(pathToFileURL(target + rest).href, context);
      }
    }
    return nextResolve(specifier, context);
  }
});
