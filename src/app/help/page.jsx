import HelpPageView from '../ui/pages/HelpPageView';
import { helpContent } from '../../content/help';

export const metadata = helpContent.metadata;

export default function Page() {
  return <HelpPageView />;
}
