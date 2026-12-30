// Edge Function: Payment webhook (Greenn / generic)
// Handles annual & lifetime plans, automatic refunds/cancellations,
// logs raw payloads to webhook_raw_events, updates user_plans & buyers_*,
// and sends access email via Brevo API.
// Deploy with Verify JWT = OFF (--no-verify-jwt)

import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Lang = 'pt' | 'en' | 'es' | 'it';

interface Payload {
  event?: string;
  type?: string;
  currentStatus?: string;
  status?: string;
  email?: string;
  name?: string;
  plan?: string;
  plano_id?: string;
  lang?: string;
  language?: string;
  locale?: string;
  order_id?: string;
  transaction_id?: string;
  provider?: string;
  token?: string;
  hottok?: string;
  client?: { name?: string; email?: string; country?: string };
  customer?: { name?: string; email?: string; country?: string };
  sale?: { id?: string | number; transaction_code?: string; status?: string };
  contract?: { id?: string | number; status?: string };
  product?: { id?: string | number; name?: string };
  offer?: { id?: string | number; name?: string };
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret, x-webhook-token',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

function normalizeLang(raw?: string | null): Lang | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v === 'en' || v.startsWith('en-') || v.startsWith('en_') || v.includes('english') || v.includes('ingl')) return 'en';
  if (v === 'es' || v.startsWith('es-') || v.startsWith('es_') || v.includes('espa') || v.includes('span')) return 'es';
  if (v === 'it' || v.startsWith('it-') || v.startsWith('it_') || v.includes('ital')) return 'it';
  if (v === 'pt' || v.startsWith('pt-') || v.startsWith('pt_') || v.includes('portug')) return 'pt';
  return null;
}

function resolvePurchaseLang(urlParams: URLSearchParams, payload: Payload): Lang {
  const fromQuery = normalizeLang(urlParams.get('lang') || urlParams.get('language') || urlParams.get('idioma'));
  if (fromQuery) return fromQuery;

  const fromPayload = normalizeLang(payload.lang || payload.language || payload.locale);
  if (fromPayload) return fromPayload;

  const productId = String(payload.product?.id ?? '').trim();
  if (productId) {
    if (productId === Deno.env.get('GREENN_PRODUCT_ID_EN')?.trim()) return 'en';
    if (productId === Deno.env.get('GREENN_PRODUCT_ID_ES')?.trim()) return 'es';
    if (productId === Deno.env.get('GREENN_PRODUCT_ID_IT')?.trim()) return 'it';
    if (productId === Deno.env.get('GREENN_PRODUCT_ID_PT')?.trim()) return 'pt';
  }

  return 'pt';
}

const WELCOME_EMAIL_COPY: Record<Lang, {
  defaultName: string;
  annualLabel: string;
  lifetimeLabel: string;
  subject: string;
  heading: string;
  intro: (name: string, plan: string) => string;
  ctaPrompt: string;
  ctaLabel: string;
  fallbackLink: string;
}> = {
  pt: {
    defaultName: 'Baterista',
    annualLabel: 'Assinatura Anual',
    lifetimeLabel: 'Acesso Vitalício',
    subject: 'Valide seu acesso e crie sua senha no Universo Paradiddle',
    heading: 'Bem-vindo ao Universo Paradiddle!',
    intro: (name, plan) => `Olá <strong>${name}</strong>, seu acesso (${plan}) está liberado.`,
    ctaPrompt: 'Clique no botão abaixo para validar seu acesso, criar sua senha e entrar no aplicativo:',
    ctaLabel: 'Validar acesso e criar senha',
    fallbackLink: 'Se o botão não abrir, copie e cole este link no navegador:',
  },
  en: {
    defaultName: 'Drummer',
    annualLabel: 'Annual Subscription',
    lifetimeLabel: 'Lifetime Access',
    subject: 'Validate your access and create your password — Universo Paradiddle',
    heading: 'Welcome to Universo Paradiddle!',
    intro: (name, plan) => `Hello <strong>${name}</strong>, your access (${plan}) is active.`,
    ctaPrompt: 'Click the button below to validate your access, create your password, and open the app:',
    ctaLabel: 'Validate access & create password',
    fallbackLink: 'If the button does not open, copy and paste this link in your browser:',
  },
  es: {
    defaultName: 'Baterista',
    annualLabel: 'Suscripción Anual',
    lifetimeLabel: 'Acceso Vitalicio',
    subject: 'Valida tu acceso y crea tu contraseña — Universo Paradiddle',
    heading: '¡Bienvenido a Universo Paradiddle!',
    intro: (name, plan) => `Hola <strong>${name}</strong>, tu acceso (${plan}) ya está activo.`,
    ctaPrompt: 'Haz clic en el botón de abajo para validar tu acceso, crear tu contraseña y entrar:',
    ctaLabel: 'Validar acceso y crear contraseña',
    fallbackLink: 'Si el botón no abre, copia y pega este enlace en tu navegador:',
  },
  it: {
    defaultName: 'Batterista',
    annualLabel: 'Abbonamento Annuale',
    lifetimeLabel: 'Accesso a Vita',
    subject: 'Convalida il tuo accesso e crea la password — Universo Paradiddle',
    heading: 'Benvenuto su Universo Paradiddle!',
    intro: (name, plan) => `Ciao <strong>${name}</strong>, il tuo accesso (${plan}) è attivo.`,
    ctaPrompt: 'Clicca il pulsante qui sotto per convalidare il tuo accesso, creare la password e accedere:',
    ctaLabel: 'Convalida accesso e crea password',
    fallbackLink: 'Se il pulsante non si apre, copia e incolla questo link nel browser:',
  },
};

async function sendAccessEmailViaBrevo(
  admin: SupabaseClient,
  email: string,
  name: string,
  planoId: 'anual' | 'vitalicio',
  redirectTo: string,
  lang: Lang
): Promise<{ ok: boolean; status?: number; error?: string }> {
  const brevoKey = Deno.env.get('BREVO_API_KEY');
  if (!brevoKey) return { ok: false, error: 'BREVO_API_KEY not configured' };

  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: 'recovery',
    email,
    options: { redirectTo },
  });

  if (linkErr || !linkData?.properties?.action_link) {
    return { ok: false, error: linkErr?.message || 'Failed to generate access link' };
  }

  const copy = WELCOME_EMAIL_COPY[lang];
  const actionLink = linkData.properties.action_link;
  const senderEmail = Deno.env.get('BREVO_SENDER_EMAIL') || 'contato@universoparadiddle.com';
  const senderName = Deno.env.get('BREVO_SENDER_NAME') || 'Universo Paradiddle';
  const planLabel = planoId === 'vitalicio' ? copy.lifetimeLabel : copy.annualLabel;

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name }],
      subject: copy.subject,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #07090e; color: #f8fafc; border-radius: 14px; border: 1px solid #1e293b;">
          <h2 style="margin: 0 0 12px; color: #f59e0b;">${copy.heading}</h2>
          <p style="margin: 0 0 12px; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
            ${copy.intro(name, planLabel)}
          </p>
          <p style="margin: 0 0 20px; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
            ${copy.ctaPrompt}
          </p>
          <a href="${actionLink}" style="display: inline-block; padding: 12px 22px; background: #00e676; color: #03150b; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">
            ${copy.ctaLabel}
          </a>
          <p style="margin: 20px 0 0; color: #94a3b8; font-size: 12px;">
            ${copy.fallbackLink}<br />
            <span style="word-break: break-all; color: #f59e0b;">${actionLink}</span>
          </p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    return { ok: false, status: res.status, error: await res.text() };
  }
  return { ok: true, status: res.status };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  let rawEventId: string | null = null;
  try {
    const rawBody = (await req.json()) as Payload & { data?: Payload };
    const payload: Payload = rawBody.data && !rawBody.client && !rawBody.email ? { ...rawBody, ...rawBody.data } : rawBody;
    const expectedSecret = Deno.env.get('GREENN_WEBHOOK_TOKEN') || Deno.env.get('WEBHOOK_SECRET');
    const urlParams = new URL(req.url).searchParams;
    const incomingSecret =
      req.headers.get('x-webhook-token') ||
      req.headers.get('x-greenn-token') ||
      req.headers.get('x-hottok') ||
      req.headers.get('x-webhook-secret') ||
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
      urlParams.get('token') ||
      urlParams.get('secret') ||
      urlParams.get('hottok') ||
      payload.token ||
      payload.hottok;

    if (expectedSecret && incomingSecret !== expectedSecret) {
      return json({ error: 'Unauthorized' }, 401);
    }

    const lang = resolvePurchaseLang(urlParams, payload);
    const copy = WELCOME_EMAIL_COPY[lang];
    const isGreenn = Boolean(payload.client || payload.sale || payload.currentStatus || payload.contract);
    const provider = payload.provider ?? (isGreenn ? 'greenn' : 'webhook');
    const statusSignal = String(
      payload.currentStatus ?? payload.sale?.status ?? payload.contract?.status ?? payload.status ?? payload.event ?? ''
    ).trim();

    const { data: logged } = await admin
      .from('webhook_raw_events')
      .insert({
        provider,
        event_type: [payload.event, payload.type, statusSignal, `lang:${lang}`].filter(Boolean).join(' | ') || 'unknown',
        payload,
        processed: false,
      })
      .select('id')
      .maybeSingle();
    rawEventId = (logged?.id as string | undefined) ?? null;

    const email = (payload.client?.email ?? payload.customer?.email ?? payload.email ?? '').trim().toLowerCase();
    const customerName =
      payload.client?.name?.trim() || payload.customer?.name?.trim() || payload.name?.trim() || copy.defaultName;
    if (!email) throw new Error('Missing customer email');

    const s = statusSignal.toLowerCase();
    const isRefund = s.includes('refund') || s.includes('reembols') || s.includes('chargeback') || s.includes('dispute');
    const isCancel = s.includes('cancel') || s.includes('expir');
    const isApproved =
      !isRefund &&
      !isCancel &&
      (s === 'paid' ||
        s === 'approved' ||
        s === 'completed' ||
        s === 'active' ||
        s === 'ativo' ||
        s.includes('paid') ||
        s.includes('approv') ||
        s.includes('aprovad') ||
        s.includes('complet') ||
        s.includes('confirm') ||
        s.includes('authoriz') ||
        s.includes('liberad'));

    if (!isApproved && !isRefund && !isCancel) {
      if (rawEventId) {
      await admin
        .from('webhook_raw_events')
        .update({
          processed: brevo ? brevo.ok : true,
          error_message: brevo && !brevo.ok ? `Brevo error (${brevo.status ?? 'n/a'}): ${brevo.error}` : null,
        })
        .eq('id', rawEventId);
    }
      return json({ ok: true, ignored_status: statusSignal, lang });
    }

    let user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | undefined;
    for (let page = 1; page <= 20; page++) {
      const { data: usersData, error: listErr } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (listErr) throw listErr;
      user = usersData.users.find((u) => u.email?.toLowerCase() === email);
      if (user || usersData.users.length < 1000) break;
    }

    if (!user && isApproved) {
      const { data: created, error: createErr } = await admin.auth.admin.createUser({
        email,
        email_confirm: true,
        user_metadata: { display_name: customerName, language: lang },
      });
      if (createErr) throw createErr;
      user = created.user;
    } else if (user) {
      await admin.auth.admin.updateUserById(user.id, {
        user_metadata: { ...(user.user_metadata ?? {}), display_name: customerName, language: lang },
      });
    }

    if (!user) {
      if (rawEventId) {
      await admin
        .from('webhook_raw_events')
        .update({
          processed: brevo ? brevo.ok : true,
          error_message: brevo && !brevo.ok ? `Brevo error (${brevo.status ?? 'n/a'}): ${brevo.error}` : null,
        })
        .eq('id', rawEventId);
    }
      return json({ ok: true, skipped: 'User not found', lang });
    }

    await admin.from('profiles').upsert(
      { id: user.id, display_name: customerName, language: lang, updated_at: new Date().toISOString() },
      { onConflict: 'id' }
    );

    const lifetimeId = Deno.env.get('GREENN_VITALICIO_PRODUCT_ID')?.trim();
    const hints = `${payload.plano_id ?? ''} ${payload.plan ?? ''} ${payload.product?.name ?? ''} ${payload.offer?.name ?? ''}`.toLowerCase();
    const planoId: 'anual' | 'vitalicio' =
      (lifetimeId && String(payload.product?.id ?? '') === lifetimeId) ||
      hints.includes('vital') ||
      hints.includes('lifetime')
        ? 'vitalicio'
        : 'anual';

    const txId =
      String(
        payload.sale?.transaction_code ??
          payload.sale?.id ??
          payload.contract?.id ??
          payload.transaction_id ??
          payload.order_id ??
          ''
      ) || null;

    const { data: existingPlan } = await admin
      .from('user_plans')
      .select('id')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    const now = new Date();
    const expiresAt = planoId === 'vitalicio' ? null : new Date(now.getTime() + 365 * 86400000).toISOString();

    const planValues =
      isRefund || isCancel
        ? {
            user_id: user.id,
            plano_id: planoId,
            language: lang,
            status: isRefund ? 'reembolsado' : 'cancelado',
            greenn_transaction_id: txId,
            updated_at: now.toISOString(),
          }
        : {
            user_id: user.id,
            plano_id: planoId,
            language: lang,
            data_inicio: now.toISOString(),
            data_final: expiresAt,
            status: 'ativo',
            greenn_transaction_id: txId,
            updated_at: now.toISOString(),
          };

    const { error: planErr } = existingPlan
      ? await admin.from('user_plans').update(planValues).eq('id', existingPlan.id)
      : await admin.from('user_plans').insert(planValues);
    if (planErr) throw planErr;

    await admin.from('user_subscriptions').upsert(
      {
        user_id: user.id,
        plan_type: planoId === 'vitalicio' ? 'lifetime' : 'annual',
        status: isRefund ? 'refunded' : isCancel ? 'canceled' : 'active',
        provider,
        external_order_id: txId,
        starts_at: now.toISOString(),
        expires_at: expiresAt,
        refunded_at: isRefund ? now.toISOString() : null,
        updated_at: now.toISOString(),
      },
      { onConflict: 'user_id' }
    );

    const buyerTable = `buyers_${lang}`;
    const buyerRow =
      isRefund || isCancel
        ? {
            user_id: user.id,
            email,
            display_name: customerName,
            plano_id: planoId,
            status: isRefund ? 'reembolsado' : 'cancelado',
            greenn_transaction_id: txId,
            provider,
            updated_at: now.toISOString(),
          }
        : {
            user_id: user.id,
            email,
            display_name: customerName,
            plano_id: planoId,
            status: 'ativo',
            data_inicio: now.toISOString(),
            data_final: expiresAt,
            greenn_transaction_id: txId,
            provider,
            updated_at: now.toISOString(),
          };

    const { error: buyerErr } = await admin.from(buyerTable).upsert(buyerRow, { onConflict: 'user_id' });
    if (buyerErr) throw buyerErr;

    const brevo = isApproved
      ? await sendAccessEmailViaBrevo(
          admin,
          email,
          customerName,
          planoId,
          Deno.env.get('APP_URL') || 'https://universoparadiddle.vercel.app',
          lang
        )
      : undefined;

    if (rawEventId) {
      await admin
        .from('webhook_raw_events')
        .update({
          processed: brevo ? brevo.ok : true,
          error_message: brevo && !brevo.ok ? `Brevo error (${brevo.status ?? 'n/a'}): ${brevo.error}` : null,
        })
        .eq('id', rawEventId);
    }
    return json({
      ok: true,
      provider,
      lang,
      buyer_table: buyerTable,
      user_id: user.id,
      plano_id: planoId,
      ...(brevo ? { brevo } : { status: planValues.status }),
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : JSON.stringify(err);
    if (rawEventId) await admin.from('webhook_raw_events').update({ error_message: message }).eq('id', rawEventId);
    return json({ error: message }, 500);
  }
});
