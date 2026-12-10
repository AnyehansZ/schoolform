import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { calendarWeeks, dayLabel, monthOffset } from '../core/planner';
import { palettes, type Palette } from '../theme';
import { useUI } from '../ui';

const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function PlannerCalendar({ date, today, counts, onSelect }: {
  date: string;
  today: string;
  counts: ReadonlyMap<string, number>;
  onSelect: (date: string) => void;
}) {
  const { mode, styles } = useUI();
  const calendar = calendars[mode];
  const month = new Date(`${date.slice(0, 7)}-01T12:00:00`);
  const title = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const previous = monthOffset(date, -1);
  const next = monthOffset(date, 1);

  function changeMonth(target: string | undefined) {
    if (!target) return;
    onSelect(target.slice(0, 7) === today.slice(0, 7) ? today : target);
  }

  return (
    <View style={calendar.surface}>
      <View style={calendar.toolbar}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month"
          disabled={!previous} onPress={() => changeMonth(previous)} style={calendar.nav}>
          <Text style={calendar.arrow}>‹</Text>
        </Pressable>
        <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={calendar.month}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month"
          disabled={!next} onPress={() => changeMonth(next)} style={calendar.nav}>
          <Text style={calendar.arrow}>›</Text>
        </Pressable>
      </View>
      <ScrollView horizontal contentContainerStyle={calendar.scrollContent} nestedScrollEnabled>
        <View style={calendar.grid}>
          <View style={calendar.row} importantForAccessibility="no-hide-descendants">
            {weekdays.map((day, index) => <Text key={index} style={calendar.weekday}>{day}</Text>)}
          </View>
          {calendarWeeks(date).map((week, index) => (
            <View key={index} style={calendar.row}>
              {week.map((day, column) => {
                if (!day) return <View key={column} style={calendar.cell} />;
                const selected = day === date;
                const count = counts.get(day) ?? 0;
                const summary = count === 1 ? '1 planned item' : `${count} planned items`;
                return (
                  <Pressable key={day} accessibilityRole="button"
                    accessibilityLabel={`${day === today ? 'Today, ' : ''}${dayLabel(day)}, ${summary}`}
                    accessibilityState={{ selected }} onPress={() => onSelect(day)}
                    style={({ pressed }) => [
                      calendar.cell, day === today && calendar.today, selected && calendar.selected,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[calendar.day, selected && styles.primaryText]}>{Number(day.slice(-2))}</Text>
                    {count > 0 && <View style={[calendar.dot, selected && calendar.dotSelected]} />}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      {date !== today && (
        <Pressable accessibilityRole="button" onPress={() => onSelect(today)} style={calendar.jump}>
          <Text style={styles.actionText}>Back to today</Text>
        </Pressable>
      )}
    </View>
  );
}

function createCalendarStyles(palette: Palette) {
  return StyleSheet.create({
    surface: { marginHorizontal: -10, backgroundColor: palette.surface, paddingBottom: 6, borderRadius: 16, borderWidth: 1, borderColor: palette.line },
    toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, paddingTop: 4 },
    nav: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
    arrow: { fontSize: 28, fontWeight: '700', color: palette.accent },
    month: { flex: 1, textAlign: 'center', color: palette.ink, fontWeight: '800', fontSize: 19 },
    scrollContent: { flexGrow: 1 },
    grid: { flexGrow: 1, minWidth: 336 },
    row: { flexDirection: 'row' },
    weekday: { flex: 1, minWidth: 48, color: palette.muted, fontSize: 13, fontWeight: '700', textAlign: 'center', paddingVertical: 7, borderBottomWidth: 1, borderColor: palette.line },
    cell: { flex: 1, minWidth: 48, minHeight: 48, borderWidth: 1, borderColor: 'transparent', borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingBottom: 6 },
    day: { color: palette.ink, fontSize: 16, fontWeight: '700' },
    today: { borderColor: palette.accent },
    selected: { backgroundColor: palette.accent },
    dot: { position: 'absolute', bottom: 5, width: 13, height: 3, borderRadius: 1, backgroundColor: palette.marker },
    dotSelected: { backgroundColor: palette.primaryText },
    jump: { alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  });
}

const calendars = { light: createCalendarStyles(palettes.light), dark: createCalendarStyles(palettes.dark) };
