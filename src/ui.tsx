import type { PropsWithChildren } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from './components/icon';
import { palettes, useTheme, type Palette } from './theme';

export function useUI() {
  const theme = useTheme();
  return { ...theme, styles: themedStyles[theme.mode] };
}

export function Brand() {
  const { styles } = useUI();
  return (
    <View accessible accessibilityLabel="Redance" accessibilityRole="header" style={styles.brand}>
      <View style={styles.brandTile}>
        <Image source={require('../assets/redance-foreground.png')} style={styles.brandMark} />
      </View>
      <Text style={styles.wordmark}>Redance</Text>
    </View>
  );
}

export function Screen({ children }: PropsWithChildren) {
  const { styles } = useUI();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Heading({ children }: PropsWithChildren) {
  const { styles } = useUI();
  return <Text accessibilityRole="header" style={styles.heading}>{children}</Text>;
}

export function Body({ children }: PropsWithChildren) {
  const { styles } = useUI();
  return <Text style={styles.body}>{children}</Text>;
}

export function Action({
  title, onPress, accessibilityLabel, radioSelected, icon, variant = 'secondary',
}: {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
  radioSelected?: boolean;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const { styles, palette } = useUI();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole={radioSelected === undefined ? 'button' : 'radio'}
      accessibilityState={radioSelected === undefined ? undefined : { checked: radioSelected }}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.action, primary && styles.primary, radioSelected && styles.radioSelected, pressed && styles.pressed,
      ]}
    >
      {icon && <Icon name={icon} size={20} color={primary ? palette.primaryText : palette.accent} />}
      <Text style={[styles.actionText, primary && styles.primaryText, variant === 'danger' && styles.warning]}>
        {radioSelected ? `✓ ${title}` : title}
      </Text>
    </Pressable>
  );
}

export function LedgerLink({ title, detail, icon, onPress }: {
  title: string; detail: string; icon: IconName; onPress: () => void;
}) {
  const { styles, palette } = useUI();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.ledgerLink, pressed && styles.pressed]}>
      <Icon name={icon} color={palette.accent} />
      <View style={styles.linkCopy}>
        <Text style={styles.label}>{title}</Text>
        <Body>{detail}</Body>
      </View>
      {icon !== 'portal' && <Icon name="next" color={palette.muted} size={17} />}
    </Pressable>
  );
}

export async function openPortal() {
  try {
    await Linking.openURL('https://ubstudent.online/');
  } catch {
    Alert.alert('Could not open browser', 'Visit ubstudent.online in your browser.');
  }
}

function createStyles(palette: Palette) {
  return StyleSheet.create({
    brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    brandTile: { width: 33, height: 33, borderRadius: 8, backgroundColor: '#292236', alignItems: 'center', justifyContent: 'center' },
    brandMark: { width: 51, height: 51 },
    wordmark: { fontSize: 21, fontWeight: '800', letterSpacing: -0.65, color: palette.ink },
    screen: { flex: 1, backgroundColor: palette.paper },
    content: { padding: 20, gap: 19, paddingBottom: 38, width: '100%', maxWidth: 640, alignSelf: 'center' },
    heading: { fontFamily: 'serif', fontSize: 36, fontWeight: '700', color: palette.ink },
    subhead: { fontSize: 20, fontWeight: '700', color: palette.ink },
    body: { fontSize: 16, color: palette.muted },
    kicker: { fontSize: 13, fontWeight: '700', letterSpacing: 1.1, color: palette.accent },
    badge: { fontSize: 14, fontWeight: '700', color: palette.accent, backgroundColor: palette.tint, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 4 },
    rule: { borderTopWidth: 1, borderTopColor: palette.line },
    entry: { paddingVertical: 12, gap: 5, borderBottomWidth: 1, borderBottomColor: palette.line },
    ledgerLink: { flexDirection: 'row', alignItems: 'center', gap: 13, minHeight: 60, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.line },
    linkCopy: { flex: 1, gap: 3 },
    action: { minHeight: 48, paddingHorizontal: 15, paddingVertical: 9, gap: 7, flexDirection: 'row', borderRadius: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: palette.control, backgroundColor: palette.surface },
    actionText: { flexShrink: 1, fontSize: 16, fontWeight: '700', color: palette.accent, textAlign: 'center' },
    primary: { backgroundColor: palette.accent, borderColor: palette.accent },
    primaryText: { color: palette.primaryText },
    radioSelected: { backgroundColor: palette.tint, borderColor: palette.accent },
    pressed: { opacity: 0.73 },
    warning: { color: palette.warning },
    input: { minHeight: 48, paddingHorizontal: 12, paddingVertical: 9, color: palette.ink, backgroundColor: palette.surface, borderWidth: 1, borderColor: palette.control, borderRadius: 9, fontSize: 16 },
    label: { color: palette.ink, fontWeight: '700', fontSize: 16 },
    field: { gap: 5 },
    group: { gap: 10 },
    time: { fontVariant: ['tabular-nums'], fontSize: 15, fontWeight: '700', color: palette.accent },
  });
}

const themedStyles = { light: createStyles(palettes.light), dark: createStyles(palettes.dark) };
