import type { LayoutDefinition } from '../types';

/**
 * System keyboard — pass everything through. For native Arabic writers who have
 * the OS Arabic layout installed and only want the editor.
 */
export const systemKeyboard: LayoutDefinition = {
  id: 'system',
  name: 'System keyboard',
  description:
    'Type with your operating system Arabic layout. TypeArabic adds no mapping of its own.',
  passthrough: true,
  entries: [],
};