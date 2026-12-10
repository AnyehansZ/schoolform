import { useColorScheme } from 'react-native';
import { usePlanner } from './core/plan-store';

export const palettes = {
  light: {
    paper: '#F5F4F7',
    surface: '#FFFFFF',
    ink: '#24222A',
    muted: '#565262',
    accent: '#54468F',
    tint: '#EAE6F7',
    line: '#D9D5E2',
    control: '#777183',
    warning: '#982C47',
    primaryText: '#FFFFFF',
    marker: '#985246',
  },
  dark: {
    paper: '#151419',
    surface: '#222128',
    ink: '#F4F1F8',
    muted: '#C0B9CB',
    accent: '#D5CAFF',
    tint: '#363044',
    line: '#494454',
    control: '#8B859C',
    warning: '#FFACC4',
    primaryText: '#231C36',
    marker: '#E6A597',
  },
};

export type Palette = (typeof palettes)[keyof typeof palettes];

export function useTheme() {
  const system = useColorScheme();
  const { appearance } = usePlanner();
  const mode = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  return { mode, palette: palettes[mode], appearance };
}
