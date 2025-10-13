export const tabOrder = ['index', 'workouts', 'progress', 'profile'] as const;
export type TabName = typeof tabOrder[number];
export function getTabIndex(name: TabName) {
  return tabOrder.indexOf(name);
}
