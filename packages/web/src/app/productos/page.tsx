import { redirect } from 'next/navigation';

/** Las landings viven en cada producto; el nav ya apunta ahí. */
export default function ProductosIndexPage() {
  redirect('/');
}
