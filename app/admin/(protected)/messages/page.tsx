import { getAdminMessages } from '@/lib/queries/admin';
import { MessagesClient } from './messages-client';

export const metadata = { title: 'Messages' };

export default async function MessagesPage() {
  const { rows, error } = await getAdminMessages();
  return <MessagesClient rows={rows} loadError={error} />;
}
