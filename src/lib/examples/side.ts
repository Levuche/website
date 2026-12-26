import type { SideGroup } from '@/components/side-list';
import { CATEGORIES, examplesIn } from './index';
import { layoutPath } from './layout-words';
import { RECIPE_LIST } from './recipes';
import { LAYOUTS } from './side-words';
import type { RecipeId } from './types';

/*
 * The side list of /examples, its category pages and its layout pages
 * (website#682): every category, then the layouts as a group of their own.
 */

export function exampleGroups(layout?: RecipeId): SideGroup[] {
  return [
    ...CATEGORIES.map((category) => ({
      id: category.id,
      title: category.title,
      href: `/examples/${category.id}`,
      count: examplesIn(category.id).length,
      items: [],
    })),
    {
      id: LAYOUTS,
      title: 'Layouts',
      href: '/examples#layouts',
      count: RECIPE_LIST.length,
      items: RECIPE_LIST.map((one) => ({
        label: one.name,
        href: layoutPath(one.id),
        current: one.id === layout,
      })),
    },
  ];
}
