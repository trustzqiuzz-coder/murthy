import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/auth-context';
import { Sidebar } from '@/components/Sidebar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Academic Advisor AI',
  description: 'AI-powered academic advisor for Nigerian university students',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background">
        <AuthProvider>
          <Sidebar />
          <div className="md:ml-64">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
