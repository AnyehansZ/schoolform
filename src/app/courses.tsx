import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { CardChips, SummaryCard } from '../components/summary-card';
import { loadAcademic, type AcademicState } from '../core/academic';
import { demoAdapter } from '../core/demo';
import { Action, Body, Heading, openPortal, Screen, useUI } from '../ui';

function AcademicContent({ state }: { state: AcademicState }) {
  const router = useRouter();
  const { styles } = useUI();
  switch (state.status) {
    case 'notConfigured':
      return <>
        <Body>schoolform can’t show your official records. Open the portal in your browser to see them.</Body>
        <Action variant="primary" title="Open official portal" onPress={openPortal} />
      </>;
    case 'loading':
      return <Text accessibilityLiveRegion="polite" style={styles.body}>Loading demo courses…</Text>;
    case 'unavailable':
      return <Text accessibilityLiveRegion="polite" style={styles.body}>Academic data is unavailable offline.</Text>;
    case 'error':
      return <Text accessibilityLiveRegion="polite" style={styles.body}>The sample semester couldn’t open.</Text>;
    case 'empty':
    case 'loaded':
      return <>
        {state.period && <Body>{state.period.academicYear} · {state.period.semesterLabel}</Body>}
        {state.status === 'empty' ? (
          <Text accessibilityLiveRegion="polite" style={styles.body}>No registered courses to show.</Text>
        ) : (
          <>
            <View style={styles.group}>
              {state.courses.map(course => {
                const days = course.days?.join(' · ');
                const unit = course.credits === 1 ? 'credit' : 'credits';
                const label = [course.title, course.code, `${course.credits} ${unit}`, course.instructor, days]
                  .filter(Boolean).join(', ');
                return (
                  <SummaryCard key={course.id} title={course.title} detail={course.instructor}
                    metric={course.credits} unit={unit} accessibilityLabel={label}
                    onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}>
                    <CardChips values={days ? [course.code, days] : [course.code]} />
                  </SummaryCard>
                );
              })}
            </View>
            <Text accessibilityLiveRegion="polite" style={styles.label}>
              Total: {state.courses.reduce((sum, course) => sum + course.credits, 0)} credits
            </Text>
          </>
        )}
      </>;
  }
}

function DemoCourses() {
  const [state, setState] = useState<AcademicState>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    void loadAcademic(demoAdapter).then(result => { if (active) setState(result); });
    return () => { active = false; };
  }, []);
  return <AcademicContent state={state} />;
}

export default function Courses() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isDemo = mode === 'demo';
  return (
    <Screen>
      <Stack.Screen options={{ title: isDemo ? 'Demo data' : 'Academic preview' }} />
      <Heading>Registered courses</Heading>
      {isDemo ? <DemoCourses /> : <AcademicContent state={{ status: 'notConfigured' }} />}
    </Screen>
  );
}
