import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, BackHandler, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PlannerCalendar } from '../../components/planner-calendar';
import { CardChips, SummaryCard } from '../../components/summary-card';
import { usePlanner } from '../../core/plan-store';
import { dayLabel, groupAgenda, localDate, overlaps, plannedMinutes, validatePlan, type PlanDraft, type PlanItem, type PlanKind } from '../../core/planner';
import { Action, Body, Heading, Screen, useUI } from '../../ui';

const kinds: PlanKind[] = ['Timetable entry', 'Study task'];
const fields = [
  { key: 'title', label: 'Title', limit: 120 },
  { key: 'date', label: 'Day (YYYY-MM-DD)', limit: 10 },
  { key: 'start', label: 'Start time (HH:MM)', limit: 5 },
  { key: 'end', label: 'End time (HH:MM)', limit: 5 },
] as const;

function PlanEditor({ item, date, onClose, onSave }: {
  item?: PlanItem;
  date: string;
  onClose: () => void;
  onSave: (date: string) => void;
}) {
  const planner = usePlanner();
  const { styles } = useUI();
  const [draft, setDraft] = useState<PlanDraft>(item ?? {
    kind: 'Study task',
    title: '',
    date,
    start: '',
    end: '',
  });
  const [error, setError] = useState<string>();

  function save() {
    const problem = validatePlan(draft);
    if (problem) {
      setError(problem);
      return;
    }
    try {
      planner.save({ ...draft, title: draft.title.trim() }, item?.id);
      onSave(draft.date);
    } catch {
      setError('Could not save the item on this device.');
    }
  }

  return (
    <Screen>
      <Heading>{item ? 'Edit planner entry' : 'Make time for it'}</Heading>
      <Text style={styles.label}>Item type</Text>
      <View accessibilityRole="radiogroup" style={styles.group}>
        {kinds.map(kind => (
          <Action key={kind} title={kind} onPress={() => setDraft({ ...draft, kind })}
            radioSelected={draft.kind === kind} />
        ))}
      </View>
      {fields.map(({ key, label, limit }) => (
        <View key={key} style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            accessibilityLabel={label}
            style={styles.input}
            autoCapitalize={key === 'title' ? 'sentences' : 'none'}
            autoCorrect={key === 'title'}
            autoComplete="off"
            importantForAutofill="no"
            maxLength={limit}
            value={draft[key]}
            onChangeText={value => setDraft(previous => ({ ...previous, [key]: value }))}
          />
        </View>
      ))}
      {error && <Text accessibilityRole="alert" style={[styles.body, styles.warning]}>{error}</Text>}
      <Action variant="primary" title="Save item" onPress={save} />
      <Action title="Cancel" onPress={onClose} />
    </Screen>
  );
}

export default function Planner() {
  const planner = usePlanner();
  const { styles } = useUI();
  const [date, setDate] = useState(() => localDate());
  const today = localDate();
  const [editor, setEditor] = useState<{ item?: PlanItem } | null>(null);
  useFocusEffect(useCallback(() => {
    if (!editor) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setEditor(null);
      return true;
    });
    return () => back.remove();
  }, [editor]));

  // Clearing local data from More also invalidates any open edit of a deleted item.
  if (editor && (!editor.item || planner.items?.some(item => item.id === editor.item?.id))) {
    return <PlanEditor item={editor.item} date={date} onClose={() => setEditor(null)} onSave={savedDate => {
      setEditor(null);
      setDate(savedDate);
    }} />;
  }

  function confirmDelete(item: PlanItem) {
    Alert.alert('Delete this item?', 'This removes it from your agenda on this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => {
        try {
          planner.remove(item.id);
        } catch {
          Alert.alert('Could not delete item', 'Your agenda was not changed.');
        }
      } },
    ]);
  }

  const agenda = groupAgenda(planner.items ?? []);
  const day = agenda.get(date) ?? [];
  const counts = new Map(Array.from(agenda, ([key, items]) => [key, items.length]));
  const nextDate = Array.from(agenda.keys()).find(key => key > date);

  return (
    <Screen>
      <Heading>My planner</Heading>
      {planner.items ? (
        <>
          <PlannerCalendar date={date} today={today} counts={counts} onSelect={setDate} />
          <View style={styles.group}>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.subhead}>
              {dayLabel(date)}
            </Text>
            {!day.length && <Body>{agenda.size ? 'Nothing planned for this day.' : 'No items yet.'}</Body>}
            <Action variant="primary" icon="plus" title="Add item" onPress={() => setEditor({})} />
            {!day.length && nextDate && (
              <Action title={`Next planned day: ${dayLabel(nextDate)}`} onPress={() => setDate(nextDate)} />
            )}
            {day.map(item => (
              <SummaryCard key={item.id} title={item.title} detail={item.kind}
                metric={plannedMinutes(item)} unit="min"
                rail={item.kind === 'Timetable entry' ? 'timetable' : 'study'}>
                <CardChips values={[`${item.start}–${item.end}`]} />
                {overlaps(item, day) && <Text style={[styles.label, styles.warning]}>Overlaps another item</Text>}
                <View style={[styles.rule, agendaStyles.controls]}>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.title}`}
                    onPress={() => setEditor({ item })}
                    style={({ pressed }) => [agendaStyles.control, pressed && styles.pressed]}>
                    <Text style={styles.actionText}>Edit</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${item.title}`}
                    onPress={() => confirmDelete(item)}
                    style={({ pressed }) => [agendaStyles.control, pressed && styles.pressed]}>
                    <Text style={[styles.actionText, styles.warning]}>Delete</Text>
                  </Pressable>
                </View>
              </SummaryCard>
            ))}
          </View>
        </>
      ) : planner.readError ? (
        <>
          <Text accessibilityRole="alert" style={[styles.body, styles.warning]}>Could not read your agenda.</Text>
          <Action variant="primary" title="Try again" onPress={planner.reload} />
        </>
      ) : <Body>Loading agenda…</Body>}
    </Screen>
  );
}

const agendaStyles = StyleSheet.create({
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  control: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 8 },
});
