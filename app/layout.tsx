import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Sidebar from '@/components/Layout/Sidebar';
import Header from '@/components/Layout/Header';
import ToastProvider from '@/components/ToastProvider';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Admin Panel - Product Management',
  description: 'Admin panel for managing products and variants',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-gray-50`}>
         <ToastProvider />
         <AuthProvider>
        <div className="flex h-screen">
          <Sidebar />
          <div className="flex-1 flex flex-col md:pl-64">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                  {children}
                </div>
              </div>
            </main>
          </div>
        </div>
        </AuthProvider>
      </body>
    </html>
  );
}