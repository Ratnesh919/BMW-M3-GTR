import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'BMW M3 GTR — Pure Racing DNA',
  description: 'Experience the legendary BMW M3 GTR race car through cinematic scroll-driven visuals. Widebody aerodynamics, precision engineering, pure racing DNA.',
  keywords: ['BMW M3 GTR', 'race car', 'motorsport', 'widebody', 'ALMS', 'endurance racing'],
  openGraph: {
    title: 'BMW M3 GTR — Pure Racing DNA',
    description: 'Cinematic showcase of the ultimate BMW racing machine.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#020408',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
