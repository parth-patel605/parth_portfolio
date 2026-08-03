'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { ActionResult } from './actions';

/** Admin-only. RLS rejects these for anyone without an active admin row. */

async function client() {
  const supabase = await createClient();
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

function explain(error: { code?: string; message: string }): string {
  if (error.code === '42501' || /row-level security/i.test(error.message)) {
    return 'Permission denied. Your account is not an active admin.';
  }
  if (error.code === '42P01' || error.code === 'PGRST205') {
    return 'The contact_messages table does not exist yet. Run the SQL in supabase/RUN_THIS_IN_SUPABASE.sql.';
  }
  return error.message || 'Something went wrong.';
}

export async function setMessageRead(id: string, isRead: boolean): Promise<ActionResult> {
  try {
    const supabase = await client();
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: isRead } as never)
      .eq('id', id);
    if (error) return { ok: false, message: explain(error) };
    revalidatePath('/admin/messages');
    revalidatePath('/admin');
    return { ok: true, message: isRead ? 'Marked as read.' : 'Marked as unread.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

export async function deleteMessage(id: string): Promise<ActionResult> {
  try {
    const supabase = await client();
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) return { ok: false, message: explain(error) };
    revalidatePath('/admin/messages');
    revalidatePath('/admin');
    return { ok: true, message: 'Message deleted.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}

export async function markAllRead(): Promise<ActionResult> {
  try {
    const supabase = await client();
    const { error } = await supabase
      .from('contact_messages')
      .update({ is_read: true } as never)
      .eq('is_read', false);
    if (error) return { ok: false, message: explain(error) };
    revalidatePath('/admin/messages');
    revalidatePath('/admin');
    return { ok: true, message: 'All messages marked as read.' };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Unexpected error.' };
  }
}
