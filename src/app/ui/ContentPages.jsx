import AboutPageView from './pages/AboutPageView';
import ContactPageView from './pages/ContactPageView';
import HelpPageView from './pages/HelpPageView';
import LegalPageView from './pages/LegalPageView';
import { privacyContent } from '../../content/privacy';
import { termsContent } from '../../content/terms';
import { cookiesContent } from '../../content/cookies';
import { disclaimerContent } from '../../content/disclaimer';

export function AboutPage() {
  return <AboutPageView />;
}

export function ContactPage() {
  return <ContactPageView />;
}

export function HelpPage() {
  return <HelpPageView />;
}

export function PrivacyPage() {
  return <LegalPageView content={privacyContent} />;
}

export function TermsPage() {
  return <LegalPageView content={termsContent} />;
}

export function CookiePolicyPage() {
  return <LegalPageView content={cookiesContent} />;
}

export function DisclaimerPage() {
  return <LegalPageView content={disclaimerContent} />;
}
