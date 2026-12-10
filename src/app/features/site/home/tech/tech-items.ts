import type { JrTechListItem } from '@joanroucoux/jr-ui/tech-list';

import { CORE_STACK, TECH, type TechDef, type TechId } from './tech';

export const techItems = (ids: readonly TechId[], translate: (key: string) => string): JrTechListItem[] =>
  ids.map((id) => {
    const def: TechDef = TECH[id];
    return {
      id,
      label: def.label ?? translate('site.home.tech.' + id),
      icon: def.icon,
      core: CORE_STACK.has(id),
    };
  });
