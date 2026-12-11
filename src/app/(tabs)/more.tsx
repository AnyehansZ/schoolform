import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { usePlanner, type AppearancePreference } from '../../core/plan-store';
import { Action, Body, Heading, LedgerLink, openPortal, Screen, useUI } from '../../ui';

const appearances = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

export default function More() {
  const planner = usePlanner();
  const router = useRouter();
  const { styles } = useUI();

  function changeAppearance(value: AppearancePreference) {
    if (value === planner.appearance) return;
    try {
      planner.setAppearance(value);
    } catch {
      Alert.alert('Couldn’t save appearance', 'The current appearance hasn’t changed.');
    }
  }

  function clearLocalData() {
    Alert.alert('Clear local data?', 'This deletes your planner entries and resets appearance to System.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear data', style: 'destructive', onPress: () => {
        try {
          planner.clear();
          Alert.alert('Local data cleared', 'Your planner is empty.');
        } catch {
          Alert.alert('Could not clear data', 'Try again from this screen.');
        }
      } },
    ]);
  }

  return (
    <Screen>
      <Heading>Settings & privacy</Heading>
      <View style={styles.entry}>
        <Text accessibilityRole="header" style={styles.subhead}>Appearance</Text>
        <View accessibilityRole="radiogroup" style={settings.options}>
          {appearances.map(({ value, label }) => (
            <View key={value} style={settings.option}>
              <Action title={label} onPress={() => changeAppearance(value)} radioSelected={planner.appearance === value} />
            </View>
          ))}
        </View>
      </View>
      <View style={styles.group}>
        <Text accessibilityRole="header" style={styles.subhead}>What stays here</Text>
        <Body>Your planner and appearance preference stay on this device. schoolform doesn’t collect academic records, track activity, or back up your data.</Body>
        <Action variant="danger" title="Clear local data" onPress={clearLocalData} />
      </View>
      <View style={styles.group}>
        <Text accessibilityRole="header" style={styles.subhead}>schoolform and the university</Text>
        <Body>schoolform is unofficial and not endorsed by the University of Buea. The portal is the source for official records.</Body>
        <LedgerLink icon="courses" title="Academic access" detail="Live academic records aren’t available here."
          onPress={() => router.push('/courses')} />
        <LedgerLink icon="portal" title="Open official portal" detail="Opens in your browser, outside schoolform."
          onPress={openPortal} />
      </View>
    </Screen>
  );
}

const settings = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingVertical: 6 },
  option: { flexGrow: 1, flexBasis: 'auto' },
});
