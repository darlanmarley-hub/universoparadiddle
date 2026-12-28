// Edge Function: validates buyer email against user_plans
// and sends localized password-setup / recovery link via Brevo API.
// Deploy with Verify JWT = OFF (--no-verify-jwt)

import { createClient, type SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

type Lang = 'pt' | 'en' | 'es' | 'it';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function normalizeLang(raw?: unknown): Lang | null {
  if (typeof raw !== 'string') return null;
  const v = raw.trim().toLowerCase();
  if (v === 'en' || v.startsWith('en-') || v.startsWith('en_')) return 'en';
  if (v === 'es' || v.startsWith('es-') || v.startsWith('es_')) return 'es';
  if (v === 'it' || v.startsWith('it-') || v.startsWith('it_')) return 'it';
  if (v === 'pt' || v.startsWith('pt-') || v.startsWith('pt_')) return 'pt';
  return null;
}

const VALIDATE_COPY: Record<Lang, {
  defaultName: string;
  annualLabel: string;
  lifetimeLabel: string;
  missingEmail: string;
  notFound: string;
  refunded: string;
  noActivePlan: string;
  brevoError: string;
  internalError: string;
  welcomeSubject: string;
  recoverySubject: string;
  welcomeHeading: string;
  recoveryHeading: string;
  welcomeIntro: (name: string, plan: string) => string;
  recoveryIntro: (name: string) => string;
  welcomeCtaPrompt: string;
  recoveryCtaPrompt: string;
  welcomeCtaLabel: string;
  recoveryCtaLabel: string;
  fallbackLink: string;
}> = {
  pt: {
    defaultName: 'Baterista',
    annualLabel: 'Assinatura Anual',
    lifetimeLabel: 'Acesso Vitalício',
    missingEmail: 'Informe o e-mail usado na compra.',
    notFound: 'E-mail não encontrado. Verifique se digitou o mesmo e-mail usado na compra.',
    refunded: 'Este acesso foi reembolsado e está inativo.',
    noActivePlan: 'Nenhuma assinatura ativa encontrada para este e-mail.',
    brevoError: 'Erro ao enviar e-mail pela Brevo.',
    internalError: 'Erro interno ao validar acesso.',
    welcomeSubject: 'Valide seu acesso e crie sua senha no Universo Paradiddle',
    recoverySubject: 'Recuperação de senha — Universo Paradiddle',
    welcomeHeading: 'Bem-vindo ao Universo Paradiddle!',
    recoveryHeading: 'Redefinir sua senha',
    welcomeIntro: (name, plan) => `Olá <strong>${name}</strong>, seu acesso (${plan}) está liberado.`,
    recoveryIntro: (name) => `Olá <strong>${name}</strong>, recebemos um pedido para redefinir sua senha no Universo Paradiddle.`,
    welcomeCtaPrompt: 'Clique no botão abaixo para validar seu acesso, criar sua senha e entrar no aplicativo:',
    recoveryCtaPrompt: 'Clique no botão abaixo para escolher uma nova senha:',
    welcomeCtaLabel: 'Validar acesso e criar senha',
    recoveryCtaLabel: 'Criar nova senha',
    fallbackLink: 'Se o botão não abrir, copie e cole este link no navegador:',
  },
  en: {
    defaultName: 'Drummer',
    annualLabel: 'Annual Subscription',
    lifetimeLabel: 'Lifetime Access',
    missingEmail: 'Enter the email used for your purchase.',
    notFound: 'Email not found. Make sure you entered the exact email used at checkout.',
    refunded: 'This access has been refunded and is inactive.',
    noActivePlan: 'No active subscription was found for this email.',
    brevoError: 'Failed to send email via Brevo.',
    internalError: 'Internal error while validating access.',
    welcomeSubject: 'Validate your access and create your password — Universo Paradiddle',
    recoverySubject: 'Password recovery — Universo Paradiddle',
    welcomeHeading: 'Welcome to Universo Paradiddle!',
    recoveryHeading: 'Reset your password',
    welcomeIntro: (name, plan) => `Hello <strong>${name}</strong>, your access (${plan}) is active.`,
    recoveryIntro: (name) => `Hello <strong>${name}</strong>, we received a request to reset your Universo Paradiddle password.`,
    welcomeCtaPrompt: 'Click the button below to validate your access, create your password, and open the app:',
    recoveryCtaPrompt: 'Click the button below to choose a new password:',
    welcomeCtaLabel: 'Validate access & create password',
    recoveryCtaLabel: 'Create new password',
    fallbackLink: 'If the button does not open, copy and paste this link in your browser:',
  },
  es: {
    defaultName: 'Baterista',
    annualLabel: 'Suscripción Anual',
    lifetimeLabel: 'Acceso Vitalicio',
    missingEmail: 'Ingresa el correo electrónico usado en la compra.',
    notFound: 'Correo no encontrado. Verifica que escribiste el mismo correo usado en la compra.',
    refunded: 'Este acceso fue reembolsado y está inactivo.',
    noActivePlan: 'No se encontró ninguna suscripción activa para este correo.',
    brevoError: 'Error al enviar correo por Brevo.',
    internalError: 'Error interno al validar el acceso.',
    welcomeSubject: 'Valida tu acceso y crea tu contraseña — Universo Paradiddle',
    recoverySubject: 'Recuperación de contraseña — Universo Paradiddle',
    welcomeHeading: '¡Bienvenido a Universo Paradiddle!',
    recoveryHeading: 'Restablecer tu contraseña',
    welcomeIntro: (name, plan) => `Hola <strong>${name}</strong>, tu acceso (${plan}) ya está activo.`,
    recoveryIntro: (name) => `Hola <strong>${name}</strong>, recibimos una solicitud para restablecer tu contraseña en Universo Paradiddle.`,
    welcomeCtaPrompt: 'Haz clic en el botón de abajo para validar tu acceso, crear tu contraseña y entrar:',
    recoveryCtaPrompt: 'Haz clic en el botón de abajo para elegir una nueva contraseña:',
    welcomeCtaLabel: 'Validar acceso y crear contraseña',
    recoveryCtaLabel: 'Crear nueva contraseña',
    fallbackLink: 'Si el botón no abre, copia y pega este enlace en tu navegador:',
  },
  it: {
    defaultName: 'Batterista',
    annualLabel: 'Abbonamento Annuale',
    lifetimeLabel: 'Accesso a Vita',
    missingEmail: 'Inserisci l’e-mail usata per l’acquisto.',
    notFound: 'E-mail non trovata. Verifica di aver inserito la stessa e-mail usata per l’acquisto.',
    refunded: 'Questo accesso è stato rimborsato ed è inattivo.',
    noActivePlan: 'Nessun abbonamento attivo trovato per questa e-mail.',
    brevoError: 'Errore nell’invio dell’e-mail tramite Brevo.',
    internalError: 'Errore interno durante la convalida dell’accesso.',
    welcomeSubject: 'Convalida il tuo accesso e crea la password — Universo Paradiddle',
    recoverySubject: 'Recupero password — Universo Paradiddle',
    welcomeHeading: 'Benvenuto su Universo Paradiddle!',
    recoveryHeading: 'Reimposta la tua password',
    welcomeIntro: (name, plan) => `Ciao <strong>${name}</strong>, il tuo accesso (${plan}) è attivo.`,
    recoveryIntro: (name) => `Ciao <strong>${name}</strong>, abbiamo ricevuto una richiesta per reimpostare la password di Universo Paradiddle.`,
    welcomeCtaPrompt: 'Clicca il pulsante qui sotto per convalidare il tuo accesso, creare la password e accedere:',
    recoveryCtaPrompt: 'Clicca il pulsante qui sotto per scegliere una nuova password:',
    welcomeCtaLabel: 'Convalida accesso e crea password',
    recoveryCtaLabel: 'Crea nuova password',
    fallbackLink: 'Se il pulsante non si apre, copia e incolla questo link nel browser:',
  },
};

async function sendAccessEmailViaBrevo({
  admin,
  email,
  name,
  planoId = 'anual',
  redirectTo,
  mode = 'welcome',
  lang = 'pt',
}: {
  admin: SupabaseClient;
  email: string;
  name?: string;
  planoId?: 'anual' | 'vitalicio';
  redirectTo?: string;
  mode?: 'welcome' | 'recovery';
  lang?: Lang;
}): Promise<{ ok: boolean; status?: number; error?: string }> {
  const copy = VALIDATE_COPY[lang];
  const safeName = name || copy.defaultName;
  const brevoKey = Deno.env.get('BREVO_API_KEY');
  if (!brevoKey) return { ok: false, error: 'BREVO_API_KEY not configured' };

  const targetRedirect = redirectTo || Deno.env.get('APP_URL') || 'https://universoparadiddle.vercel.app';
  const { data: linkData, error: linkErr } = await admin.auth.admin.generateLink({
    type: 'recovery',
    email,
    options: { redirectTo: targetRedirect },
  });

  if (linkErr || !linkData?.properties?.action_link) {
    return { ok: false, error: linkErr?.message || 'Failed to generate access link' };
  }

  const actionLink = linkData.properties.action_link;
  const senderEmail = Deno.env.get('BREVO_SENDER_EMAIL') || 'contato@universoparadiddle.com';
  const senderName = Deno.env.get('BREVO_SENDER_NAME') || 'Universo Paradiddle';
  const planLabel = planoId === 'vitalicio' ? copy.lifetimeLabel : copy.annualLabel;
  const isRecovery = mode === 'recovery';

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': brevoKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name: safeName }],
      subject: isRecovery ? copy.recoverySubject : copy.welcomeSubject,
      htmlContent: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #07090e; color: #f8fafc; border-radius: 14px; border: 1px solid #1e293b;">
          <h2 style="margin: 0 0 12px; color: #f59e0b;">${isRecovery ? copy.recoveryHeading : copy.welcomeHeading}</h2>
          <p style="margin: 0 0 12px; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
            ${isRecovery ? copy.recoveryIntro(safeName) : copy.welcomeIntro(safeName, planLabel)}
          </p>
          <p style="margin: 0 0 20px; color: #cbd5e1; font-size: 14px; line-height: 1.5;">
            ${isRecovery ? copy.recoveryCtaPrompt : copy.welcomeCtaPrompt}
          </p>
          <a href="${actionLink}" style="display: inline-block; padding: 12px 22px; background: #00e676; color: #03150b; text-decoration: none; border-radius: 10px; font-weight: bold; font-size: 14px;">
            ${isRecovery ? copy.recoveryCtaLabel : copy.welcomeCtaLabel}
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
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  let requestedLang: Lang = 'pt';
  try {
    const { email: rawEmail, redirectTo, mode, lang: rawLang } = (await req.json()) as {
      email?: string;
      redirectTo?: string;
      mode?: 'welcome' | 'recovery';
      lang?: string;
    };
    requestedLang = normalizeLang(rawLang) ?? 'pt';
    const email = rawEmail?.trim().toLowerCase();

    if (!email) {
      return new Response(
        JSON.stringify({ ok: false, error: VALIDATE_COPY[requestedLang].missingEmail }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    let user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | undefined;
    for (let page = 1; page <= 20; page++) {
      const { data: usersData, error: listErr } = await admin.auth.admin.listUsers({
        page,
        perPage: 1000,
      });
      if (listErr) throw listErr;
      user = usersData.users.find((u) => u.email?.toLowerCase() === email);
      if (user || usersData.users.length < 1000) break;
    }

    if (!user) {
      return new Response(
        JSON.stringify({ ok: false, error: VALIDATE_COPY[requestedLang].notFound }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: planRow, error: planErr } = await admin
      .from('user_plans')
      .select('plano_id, status, data_final, language')
      .eq('user_id', user.id)
      .limit(1)
      .maybeSingle();

    if (planErr) throw planErr;

    const effectiveLang: Lang =
      normalizeLang(rawLang) ??
      normalizeLang(planRow?.language) ??
      normalizeLang(user.user_metadata?.language) ??
      'pt';
    const copy = VALIDATE_COPY[effectiveLang];

    const isExpired =
      planRow?.plano_id === 'anual' &&
      planRow?.data_final &&
      new Date(planRow.data_final).getTime() < Date.now();

    if (!planRow || planRow.status !== 'ativo' || isExpired) {
      return new Response(
        JSON.stringify({
          ok: false,
          error:
            planRow?.status === 'reembolsado'
              ? copy.refunded
              : copy.noActivePlan,
        }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const displayName =
      (user.user_metadata?.display_name as string | undefined) || copy.defaultName;

    const brevoResult = await sendAccessEmailViaBrevo({
      admin,
      email,
      name: displayName,
      planoId: planRow.plano_id as 'anual' | 'vitalicio',
      redirectTo,
      mode: mode === 'recovery' ? 'recovery' : 'welcome',
      lang: effectiveLang,
    });

    if (!brevoResult.ok) {
      return new Response(
        JSON.stringify({ ok: false, error: brevoResult.error || copy.brevoError }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        ok: true,
        lang: effectiveLang,
        plano_id: planRow.plano_id,
        brevo_status: brevoResult.status,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const errMsg =
      err instanceof Error
        ? err.message
        : err && typeof err === 'object' && 'message' in err
          ? String((err as { message: unknown }).message)
          : JSON.stringify(err);
    return new Response(
      JSON.stringify({ ok: false, error: errMsg || VALIDATE_COPY[requestedLang].internalError }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
