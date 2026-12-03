import './globals.scss';
import Script from 'next/script';
import { AuthProvider } from './ui/AuthProvider';
export const metadata = {
  metadataBase: new URL('https://estavo-2246.web.app'),
  title: { default: 'ESTAVO | Property management, made clearer', template: '%s | ESTAVO' },
  description: 'ESTAVO is a complete Real Estate Marketplace + Property Management SaaS by SOFOTONIC, for property owners, landlords, agents, managers, and tenants.',
  applicationName: 'ESTAVO',
  icons: { icon: '/brand-logo.jpg', apple: '/brand-logo.jpg' },
  alternates: { canonical: 'https://estavo-2246.web.app/' },
  other: { 'theme-color': '#0B2E33', 'color-scheme': 'light' },
  openGraph: { type: 'website', siteName: 'ESTAVO', title: 'ESTAVO | Property management, made clearer', description: 'A complete real estate marketplace and property management workspace by SOFOTONIC.', images: ['/brand-logo.jpg'] },
};
export default function RootLayout({ children }) { return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet"/></head><body><AuthProvider>{children}</AuthProvider><Script src="https://www.googletagmanager.com/gtag/js?id=G-163Q66YT2H" strategy="afterInteractive"/><Script id="estavo-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-163Q66YT2H');`}</Script><Script id="estavo-gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KXZKJD2S');`}</Script></body></html>; }
