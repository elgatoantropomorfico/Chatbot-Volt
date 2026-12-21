import type { ReactNode } from 'react';

export default function ProductosLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Instrument+Sans:wght@450;550;650;700&family=Space+Grotesk:wght@450;550;650;700&family=Syne:wght@500;700;800&display=swap"
        rel="stylesheet"
      />
      {children}
    </>
  );
}
