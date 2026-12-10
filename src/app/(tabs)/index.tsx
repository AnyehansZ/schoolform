import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { usePlanner } from '../../core/plan-store';
import { groupAgenda, localDate } from '../../core/planner';
import { Action, Body, Heading, LedgerLink, openPortal, Screen, useUI } from '../../ui';

export default function Home() {
  const router = useRouter();
  const { items } = usePlanner();
  const { palette, styles } = useUI();
  const today = new Date();
  const entries = groupAgenda(items ?? []).get(localDate(today)) ?? [];
  const first = entries[0];

  return (
    <Screen>
      <View style={home.masthead}>
        <View style={home.title}>
          <Text style={styles.kicker}>TODAY</Text>
          <Heading>{today.toLocaleDateString(undefined, { weekday: 'long' })}</Heading>
        </View>
        <View accessible accessibilityLabel={today.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}
          style={[home.dateStamp, { borderLeftColor: palette.marker }]}>
          <Text style={[home.day, { color: palette.ink }]}>{today.getDate()}</Text>
          <Text style={styles.kicker}>{today.toLocaleDateString(undefined, { month: 'short' })}</Text>
        </View>
      </View>
      <View style={[styles.rule, home.agenda]}>
        {first ? (
          <>
            <Text style={styles.time}>{first.start} · {entries.length === 1 ? '1 entry today' : `${entries.length} entries today`}</Text>
            <Text style={styles.subhead}>{first.title}</Text>
          </>
        ) : <Body>{items ? 'Nothing on your calendar today.' : 'Your calendar is on this device.'}</Body>}
        <Action variant="primary" icon="planner" title="My planner" onPress={() => router.navigate('/planner')} />
      </View>
      <View style={styles.rule}>
        <LedgerLink icon="courses" title="Explore demo" detail="A fictional semester, separate from your plans."
          onPress={() => router.push({ pathname: '/courses', params: { mode: 'demo' } })} />
        <LedgerLink icon="portal" title="Open official portal" detail="Opens in your browser. It won’t sign you into Redance."
          onPress={openPortal} />
      </View>
      <Body>Redance is unofficial and works offline.</Body>
    </Screen>
  );
}

const home = StyleSheet.create({
  masthead: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 16, rowGap: 12 },
  title: { flexGrow: 1, flexShrink: 1, gap: 2 },
  dateStamp: { paddingLeft: 13, borderLeftWidth: 3 },
  day: { fontFamily: 'serif', fontSize: 42, fontWeight: '700', fontVariant: ['tabular-nums'], includeFontPadding: false },
  agenda: { paddingTop: 12, gap: 10 },
});
