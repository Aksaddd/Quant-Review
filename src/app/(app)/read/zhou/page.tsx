import { redirect } from 'next/navigation';

/** Zhou's guide is the course itself now: its home is Readings. */
export default function ZhouHomeRedirect() {
  redirect('/read');
}
