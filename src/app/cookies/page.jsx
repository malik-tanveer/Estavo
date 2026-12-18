import LegalPageView from '../ui/pages/LegalPageView';
import { cookiesContent } from '../../content/cookies';

export const metadata = cookiesContent.metadata;

export default function Page() {
  return <LegalPageView content={cookiesContent} />;
}
