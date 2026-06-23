import { redirect } from 'next/navigation';

// Land on the docs tree directly.
export default function Home() {
  redirect('/docs');
}
