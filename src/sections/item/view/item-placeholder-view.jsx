import { useParams } from 'react-router';

import PlaceholderPage from 'src/pages/placeholder';
import { itemNavData } from 'src/layouts/nav-config';

export function ItemPlaceholderView() {
  const { section } = useParams();
  const title = itemNavData.find((nav) => nav.path === section)?.title ?? 'Item';

  return <PlaceholderPage title={title} />;
}
