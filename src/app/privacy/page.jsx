import LegalPageView from '../ui/pages/LegalPageView';
import { privacyContent } from '../../content/privacy';

export const metadata = privacyContent.metadata;

export default function Page() {
  return <LegalPageView content={privacyContent} />;
}
