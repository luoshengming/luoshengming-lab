export const themeState = $state<{ current: 'light' | 'dark' }>({
  current: 'dark',
});

export function setTheme(next: 'light' | 'dark') {
  themeState.current = next;
}
