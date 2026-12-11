import { useColorScheme } from 'react-native';
import { usePlanner } from './core/plan-store';

export const palettes = {
  light: {
    paper: '#F4F6FB',
    surface: '#FFFFFF',
    ink: '#172341',
    muted: '#4D5E7B',
    accent: '#284FD6',
    tint: '#E8EEFF',
    line: '#D7DFEE',
    control: '#72809B',
    warning: '#A9344D',
    primaryText: '#FFFFFF',
    marker: '#95610E',
  },
  dark: {
    paper: '#111928',
    surface: '#1B263A',
    ink: '#F1F5FD',
    muted: '#B7C5DD',
    accent: '#AFC3FF',
    tint: '#2A3C63',
    line: '#3C4C68',
    control: '#879ABA',
    warning: '#FFADCA',
    primaryText: '#142441',
    marker: '#FFD074',
  },
};

export type Palette = (typeof palettes)[keyof typeof palettes];

export function useTheme() {
  const system = useColorScheme();
  const { appearance } = usePlanner();
  const mode = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
  return { mode, palette: palettes[mode], appearance };
}
