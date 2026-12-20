import type { SheriffConfig } from '@softarc/sheriff-core';

export const config: SheriffConfig = {
  entryFile: 'projects/ui/src/public-api.ts',
  enableBarrelLess: true,
  modules: {
    'projects/ui/<component>': 'component:<component>',
  },
  depRules: {
    root: ['component:*'],
    'component:*': [],
    'component:button': ['component:icon'],
    'component:icon-button': ['component:icon'],
    'component:badge': ['component:icon', 'component:aisle-tag'],
    'component:alert': ['component:icon'],
    'component:check': ['component:icon'],
    'component:field': ['component:icon', 'component:input', 'component:control'],
    'component:stepper': ['component:icon'],
    'component:tab-bar': ['component:icon'],
    'component:chip': ['component:icon', 'component:badge'],
    'component:recipe-pill': ['component:badge'],
    'component:aisle-band': ['component:badge', 'component:card', 'component:aisle-tag'],
    'component:sticker': ['component:icon', 'component:avatar', 'component:aisle-tag'],
    'component:sticker-badge': ['component:aisle-tag'],
    'component:course-banner': ['component:avatar'],
    'component:empty': ['component:button'],
    'component:presence': ['component:avatar', 'component:aisle-tag'],
    'component:toast': ['component:icon', 'component:avatar', 'component:aisle-tag'],
    'component:item-row': ['component:check', 'component:avatar', 'component:aisle-tag'],
    'component:list-row': ['component:icon', 'component:avatar'],
    'component:sheet': ['component:icon', 'component:button'],
    'component:input': ['component:control'],
  },
};
