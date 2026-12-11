export type Period = { id: string; academicYear: string; semesterLabel: string };
export type Course = {
  id: string;
  code: string;
  title: string;
  credits: number;
  role?: 'required' | 'elective';
  instructor?: string;
  days?: readonly string[];
  starts?: string;
  ends?: string;
  room?: string;
};

export interface AcademicAdapter {
  getCurrentPeriod(): Promise<Period | null>;
  getRegisteredCourses(period: Period): Promise<readonly Course[]>;
}

export type AcademicState =
  | { status: 'notConfigured' | 'loading' | 'unavailable' | 'error' }
  | { status: 'empty'; period: Period | null }
  | { status: 'loaded'; period: Period; courses: readonly Course[] };

export class AcademicUnavailable extends Error {}

export function createDemoAdapter(fixture: { period: Period; registeredCourses: readonly Course[] }): AcademicAdapter {
  return {
    async getCurrentPeriod() {
      return fixture.period;
    },
    async getRegisteredCourses(period) {
      if (period.id !== fixture.period.id) throw new Error('Unknown demo period');
      return fixture.registeredCourses;
    },
  };
}

export async function loadAcademic(adapter?: AcademicAdapter): Promise<AcademicState> {
  if (!adapter) return { status: 'notConfigured' };
  try {
    const period = await adapter.getCurrentPeriod();
    if (!period) return { status: 'empty', period: null };
    const courses = await adapter.getRegisteredCourses(period);
    return courses.length ? { status: 'loaded', period, courses } : { status: 'empty', period };
  } catch (error) {
    return { status: error instanceof AcademicUnavailable ? 'unavailable' : 'error' };
  }
}
