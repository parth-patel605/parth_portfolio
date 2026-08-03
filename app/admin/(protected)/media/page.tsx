import { isSupabaseConfigured } from '@/lib/supabase/config';
import { MediaManager } from './media-manager';

export const metadata = { title: 'Media' };

export default function MediaPage() {
  return <MediaManager configured={isSupabaseConfigured} />;
}
