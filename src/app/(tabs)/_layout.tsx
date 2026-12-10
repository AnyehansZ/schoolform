import { Tabs } from 'expo-router';
import { TabDock } from '../../components/tab-dock';
import { Brand, useUI } from '../../ui';

export default function TabLayout() {
  const { palette } = useUI();
  return (
    <Tabs backBehavior="history" tabBar={props => <TabDock {...props} />} screenOptions={{
      headerStyle: { backgroundColor: palette.paper },
      headerTintColor: palette.ink,
      headerShadowVisible: false,
      headerTitle: () => <Brand />,
    }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="planner" options={{ title: 'Planner' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  );
}
