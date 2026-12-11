import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useUI } from '../ui';

export function SummaryCard({
  title, detail, metric, unit, rail, children, onPress, accessibilityLabel,
}: PropsWithChildren<{
  title: string;
  detail?: string;
  metric: number;
  unit: string;
  rail?: 'timetable' | 'study';
  onPress?: () => void;
  accessibilityLabel?: string;
}>) {
  const { mode, palette } = useUI();
  const surface = [card.surface, {
    backgroundColor: palette.surface,
    borderColor: palette.line,
    elevation: mode === 'light' ? 1 : 0,
  }];
  const content = (
    <>
      {rail && <View accessible={false} style={[card.rail, {
        backgroundColor: rail === 'timetable' ? palette.accent : palette.marker,
      }]} />}
      <View style={card.header}>
        <View style={card.copy}>
          <Text style={[card.title, { color: palette.ink }]}>{title}</Text>
          {detail && <Text style={[card.detail, { color: palette.muted }]}>{detail}</Text>}
        </View>
        <View style={card.metric}>
          <Text style={[card.number, { color: palette.accent }]}>{metric}</Text>
          <Text style={[card.unit, { color: palette.muted }]}>{unit}</Text>
        </View>
      </View>
      {children}
    </>
  );

  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [surface, pressed && { backgroundColor: palette.tint }]}>
      {content}
    </Pressable>
  ) : (
    <View style={surface}>{content}</View>
  );
}

export function CardChips({ values }: { values: readonly string[] }) {
  const { palette } = useUI();
  return (
    <View style={card.chips}>
      {values.map(value => (
        <Text key={value} style={[card.chip, { backgroundColor: palette.tint, color: palette.accent }]}>{value}</Text>
      ))}
    </View>
  );
}

const card = StyleSheet.create({
  surface: { borderRadius: 19, borderWidth: StyleSheet.hairlineWidth, padding: 15, gap: 12, minHeight: 48 },
  rail: { position: 'absolute', top: 13, bottom: 13, left: 0, width: 3, borderRadius: 2 },
  header: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', columnGap: 14, rowGap: 5 },
  copy: { flexBasis: '56%', flexGrow: 1, flexShrink: 1, gap: 4 },
  title: { fontSize: 19, fontWeight: '700' },
  detail: { fontSize: 14 },
  metric: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 4 },
  number: { fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  unit: { fontSize: 13, fontWeight: '600' },
  chips: { flexDirection: 'row', alignItems: 'flex-start', flexWrap: 'wrap', gap: 6 },
  chip: { maxWidth: '100%', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5, fontSize: 13, fontWeight: '600' },
});
