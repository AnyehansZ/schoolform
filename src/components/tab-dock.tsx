import type { Tabs } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { useUI } from '../ui';
import { Icon } from './icon';

const destinations = {
  index: { title: 'Home', icon: 'home' },
  planner: { title: 'Planner', icon: 'planner' },
  more: { title: 'More', icon: 'more' },
} as const;

type DockProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

export function TabDock({ state, emitter, navigateToTab, insets }: DockProps) {
  const { palette } = useUI();
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  return (
    <View style={[dock.frame, {
      backgroundColor: palette.paper,
      paddingBottom: Math.max(insets.bottom, 8),
      paddingLeft: Math.max(insets.left, 15),
      paddingRight: Math.max(insets.right, 15),
    }]}>
      <View accessibilityRole="tablist" style={[dock.plate, { backgroundColor: palette.surface, borderColor: palette.line }]}>
        {state.routes.map((route, index) => {
          const item = destinations[route.name as keyof typeof destinations];
          if (!item) return null;
          const selected = state.index === index;
          const color = selected ? palette.accent : palette.muted;

          return (
            <Pressable key={route.key} accessibilityRole="tab" accessibilityLabel={item.title}
              accessibilityState={{ selected }} testID={`tab-${route.name}`}
              onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={({ pressed }) => [dock.target, pressed && { backgroundColor: palette.tint }]}>
              <View style={[dock.icon, selected && { backgroundColor: palette.tint }]}>
                <Icon name={item.icon} color={color} size={21} />
              </View>
              <Text style={[dock.label, { color }, selected && dock.selected]}>{item.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const dock = StyleSheet.create({
  frame: { paddingTop: 5, alignItems: 'center' },
  plate: { width: '100%', maxWidth: 480, flexDirection: 'row', padding: 4, borderWidth: 1, borderRadius: 19, elevation: 1 },
  target: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', padding: 4, gap: 1, borderRadius: 14 },
  icon: { width: 41, height: 26, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  label: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  selected: { fontWeight: '800' },
});
