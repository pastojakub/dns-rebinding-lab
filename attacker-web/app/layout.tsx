import type { ReactNode } from 'react';

export const metadata = {
  title: 'Free Prize! — totally-legit-site',
  description: 'DNS rebinding lab — attacker page',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
