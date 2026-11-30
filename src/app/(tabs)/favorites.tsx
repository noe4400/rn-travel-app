import { TabPlaceholder } from '@/features/navigation';
import { strings } from '@/shared/i18n/strings';

export default function Route(): React.JSX.Element {
  return <TabPlaceholder title={strings.tabs.favorites} />;
}
