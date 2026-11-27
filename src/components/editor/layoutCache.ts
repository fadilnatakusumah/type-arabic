import { applyOverrides, compileLayout, getLayout, type CompiledLayout } from '../../core/keymap';
import { useSettings } from '../../core/platform/settings';

let cacheKey = '';
let cached: CompiledLayout = compileLayout(getLayout('phonetic'));

/**
 * The compiled layout for the current settings, memoised on the settings that
 * actually affect resolution. Compiling builds two maps over ~40 entries, which
 * is cheap but pointless on every keystroke.
 */
export function currentLayout(): CompiledLayout {
  const settings = useSettings.getState();
  const custom = settings.customBase === settings.layoutId ? settings.customKeymap : {};
  const key = [
    settings.layoutId,
    settings.arabicPunctuation,
    settings.arabicDigits,
    settings.physical,
    settings.digraphs,
    JSON.stringify(custom),
  ].join('|');

  if (key !== cacheKey) {
    cacheKey = key;
    cached = compileLayout(applyOverrides(getLayout(settings.layoutId), custom), {
      arabicPunctuation: settings.arabicPunctuation,
      arabicDigits: settings.arabicDigits,
      physical: settings.physical,
      digraphs: settings.digraphs,
    });
  }
  return cached;
}
