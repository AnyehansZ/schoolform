import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { findDemoCourse } from '../../core/demo';
import { Body, Heading, Screen, useUI } from '../../ui';

export default function DemoCourseDetails() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { styles } = useUI();
  const course = findDemoCourse(id);

  if (!course) {
    return (
      <Screen>
        <Heading>Course not found</Heading>
        <Body>This course isn’t in the fictional demo.</Body>
      </Screen>
    );
  }

  const facts = [
    { label: 'Type', value: course.role === 'required' ? 'Required' : course.role === 'elective' ? 'Elective' : undefined },
    { label: 'Instructor', value: course.instructor },
    { label: 'Meets', value: course.days?.join(', ') },
    { label: 'Time', value: course.starts && course.ends ? `${course.starts}–${course.ends}` : undefined },
    { label: 'Room', value: course.room },
  ].filter(fact => Boolean(fact.value));

  return (
    <Screen>
      <Text style={styles.badge}>Demo data</Text>
      <Heading>{course.title}</Heading>
      <Body>{course.code} · {course.credits} credits</Body>
      <View style={styles.rule}>
        {facts.map(({ label, value }) => (
          <View key={label} style={styles.entry}>
            <Text style={styles.label}>{label}</Text>
            <Body>{value}</Body>
          </View>
        ))}
      </View>
      {!course.days?.length && <Body>No meeting time is listed for this sample course.</Body>}
    </Screen>
  );
}
