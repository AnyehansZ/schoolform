import fixture from '../../demo-academic-data.json';
import { createDemoAdapter, type Course } from './academic';

// Narrow the JSON role values at the fixture boundary. No provider data enters here.
const courses: Course[] = fixture.registeredCourses.map(({ role, ...course }) => ({
  ...course,
  role: role === 'required' || role === 'elective' ? role : undefined,
}));

export const demoAdapter = createDemoAdapter({ ...fixture, registeredCourses: courses });

export function findDemoCourse(id: string | undefined) {
  return courses.find(course => course.id === id);
}
