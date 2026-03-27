import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Saraha — Honest Anonymous Feedback",
  description: "Get honest feedback safely and anonymously. Share your link, receive anonymous messages, and discover what people truly think.",
  keywords: ["anonymous messaging", "honest feedback", "saraha", "private chat", "encrypted messaging"],
  authors: [{ name: "Saraha Team" }],
  openGraph: {
    title: "Saraha — Honest Anonymous Feedback",
    description: "Get honest feedback safely and anonymously. Discover what people truly think.",
    url: "https://saraha.com",
    siteName: "Saraha",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Saraha - Anonymous Feedback",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Saraha — Honest Anonymous Feedback",
    description: "Get honest feedback safely and anonymously.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { LanguageProvider } from '@/context/LanguageContext';

import { NotificationProvider } from '@/context/NotificationContext';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const theme = user.preferences?.theme || 'dark';
            const locale = localStorage.getItem('locale') || 'en';
            
            if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
              document.documentElement.classList.add('dark');
            } else if (theme === 'light') {
              document.documentElement.classList.add('light');
            }
            
            document.documentElement.lang = locale;
            document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
          } catch (e) {}
        ` }} />
      </head>
      <body
        className={`${inter.variable} antialiased`}
        style={{ fontFamily: 'var(--font-inter), Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}
        suppressHydrationWarning
      >
        <LanguageProvider>
          <NotificationProvider>
            {children}
            <ToastContainer
              position="top-right"
              autoClose={2500}
              hideProgressBar
              newestOnTop
              closeOnClick
              pauseOnFocusLoss={false}
              draggable
              pauseOnHover
              theme="colored"
              toastStyle={{
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 500,
              }}
            />
          </NotificationProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
