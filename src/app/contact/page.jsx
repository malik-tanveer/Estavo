import ContactPageView from '../ui/pages/ContactPageView';
import { contactContent } from '../../content/contact';

export const metadata = contactContent.metadata;

export default function Page() {
  return <ContactPageView />;
}
