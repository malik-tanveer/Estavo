import LegalPageView from '../ui/pages/LegalPageView';
import { disclaimerContent } from '../../content/disclaimer';

export const metadata = disclaimerContent.metadata;

export default function Page() {
  return <LegalPageView content={disclaimerContent} />;
}
