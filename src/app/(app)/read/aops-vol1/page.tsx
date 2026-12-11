import AopsCourseHome from '@/components/course/AopsCourseHome';
import { AOPS_COURSE } from '@/data/aops-course';
import { aopsAllSections } from '@/lib/aops-sections';

export const metadata = { title: `${AOPS_COURSE.code} · ${AOPS_COURSE.title}` };

/** MATH 101's class page: AoPS Vol. 1 as a Eureka course. */
export default function AopsCoursePage() {
  const all = aopsAllSections();
  const sectionCount = Object.values(all).reduce((n, s) => n + s.filter((x) => x.id !== 'problems').length, 0);
  return <AopsCourseHome sectionCount={sectionCount} />;
}
