import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import './globals.css';

const title = 'Mewati Ghee — शुद्ध भैंस का घी | Pure Buffalo Ghee';
const description = 'मेवात का शुद्ध भैंस का घी, साफ़ काँच के जार में। Pure Mewati Buffalo Ghee packed in transparent glass jars for everyday Indian cooking.';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title, description,
  openGraph: { title, description, type: 'website', images: ['/images/hero_mewati_buffalo_ghee_1796205493061.jpg'] },
  twitter: { card: 'summary_large_image' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = (await cookies()).get('mg_lang')?.value === 'en' ? 'en' : 'hi';
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500&family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@500;600;700&display=swap" />
      </head>
      <body className="bg-[#FAF8F3] text-[#17261F] antialiased selection:bg-[#163829] selection:text-[#FAF8F3]">{children}</body>
    </html>
  );
}
