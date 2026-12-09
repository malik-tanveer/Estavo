import AboutPageView from '../ui/pages/AboutPageView';
import { aboutContent } from '../../content/about';

export const metadata = aboutContent.metadata;

export default function Page() {
  return <AboutPageView />;
}
