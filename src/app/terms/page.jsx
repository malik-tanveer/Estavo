import LegalPageView from '../ui/pages/LegalPageView';
import { termsContent } from '../../content/terms';

export const metadata = termsContent.metadata;

export default function Page() {
  return <LegalPageView content={termsContent} />;
}
