import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Jane Doe - Product Designer & AI Platform Architect',
  description: 'AI-powered portfolio of Jane Doe, featuring conversational interface to explore experience, projects, and expertise.',
  keywords: ['product design', 'AI', 'portfolio', 'UX', 'platform architecture'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
