import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/AuthContext';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' });

export const metadata = {
  title: { default: 'ViewBite — WebAR Restaurant Menu Platform', template: '%s | ViewBite' },
  description: 'Transform your restaurant menu into an immersive WebAR experience. No app download required. Boost sales with 3D food visualization and real-time analytics.',
  keywords: ['WebAR', 'restaurant menu', 'augmented reality', 'food visualization', '3D menu', 'QR code menu', 'restaurant SaaS'],
  authors: [{ name: 'ViewBite Team' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://viewbite.app',
    title: 'ViewBite — WebAR Restaurant Menu Platform',
    description: 'Bring your menu to life with Augmented Reality. No app needed.',
    siteName: 'ViewBite',
  },
  twitter: { card: 'summary_large_image', title: 'ViewBite — WebAR Restaurant Menu', description: 'Bring your menu to life with AR.' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script type="module" src="https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js" async />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased`}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: { background: '#ffffff', color: '#0f172a', border: '1px solid #3b82f6', borderRadius: '12px', fontSize: '14px' },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
