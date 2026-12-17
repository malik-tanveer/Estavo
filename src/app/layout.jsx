import './globals.scss';
import Script from 'next/script';
import { AuthProvider } from './ui/AuthProvider';
import { ThemeProvider } from './ui/ThemeProvider';
export const metadata = {
  metadataBase: new URL('https://estavo-2246.web.app'),
  title: { default: 'ESTAVO | Manage Properties. Simplify Living.', template: '%s | ESTAVO' },
  description: 'ESTAVO by SOFOTONIC is a property management platform designed to help property owners, landlords, and property managers organize properties, rental units, tenant records, and rental operations.',
  applicationName: 'ESTAVO',
  icons: { icon: '/brand-logo.jpg', apple: '/brand-logo.jpg' },
  alternates: { canonical: 'https://estavo-25741.web.app/' },
  other: { 'theme-color': '#0B2E33', 'color-scheme': 'light dark' },
  openGraph: { type: 'website', siteName: 'ESTAVO', title: 'ESTAVO | Manage Properties. Simplify Living.', description: 'ESTAVO by SOFOTONIC helps property owners and landlords organize buildings, rental units, tenant records, and rental operations in one workspace.', images: ['/brand-logo.jpg'] },
};
const themeInitScript = `(function(){try{var t=localStorage.getItem('estavo-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);document.documentElement.style.colorScheme=t;}catch(e){}})();`;
export default function RootLayout({ children }) { return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInitScript }} /><link rel="preconnect" href="https://fonts.googleapis.com"/><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet"/></head><body><ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider><Script src="https://www.googletagmanager.com/gtag/js?id=G-163Q66YT2H" strategy="afterInteractive"/><Script id="estavo-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){window.dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-163Q66YT2H');`}</Script><Script id="estavo-gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-KXZKJD2S');`}</Script></body></html>; }
