import AopsReadings from '@/components/course/AopsReadings';
import { AOPS_COURSE } from '@/data/aops-course';
import { aopsAllSections } from '@/lib/aops-sections';

export const metadata = { title: `Readings · ${AOPS_COURSE.code}` };

export default function AopsReadingsPage() {
  return <AopsReadings sections={aopsAllSections()} />;
}
