import { supabase } from './supabase';

const WELCOME_SENT_PREFIX = 'universo-paradiddle:welcome-sent:';

export async function sendWelcomeEmailOnce(
  userId: string,
  email: string,
  type: 'welcome' | 'access_validated' = 'welcome'
): Promise<void> {
  const storageKey = `${WELCOME_SENT_PREFIX}${userId}`;
  if (localStorage.getItem(storageKey) === '1') return;

  try {
    const { error } = await supabase.functions.invoke('send-brevo-email', {
      body: { toEmail: email, type },
    });
    if (!error) {
      localStorage.setItem(storageKey, '1');
    }
  } catch {
    // Non-blocking: do not interrupt login if Edge Function is not deployed yet
  }
}
