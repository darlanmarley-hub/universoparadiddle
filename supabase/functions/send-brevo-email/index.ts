import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface EmailRequestBody {
  toEmail: string;
  toName?: string;
  type?: 'welcome' | 'access_validated';
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Token de autenticação ausente.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Usuário não autenticado.' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as EmailRequestBody;
    const targetEmail = (body.toEmail || user.email || '').trim();
    if (!targetEmail) {
      return new Response(JSON.stringify({ error: 'E-mail de destino inválido.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const brevoApiKey = Deno.env.get('BREVO_API_KEY');
    const senderEmail = Deno.env.get('BREVO_SENDER_EMAIL') ?? 'contato@universoparadiddle.com';
    const senderName = Deno.env.get('BREVO_SENDER_NAME') ?? 'Universo Paradiddle';

    if (!brevoApiKey) {
      return new Response(
        JSON.stringify({ error: 'BREVO_API_KEY não configurada nos Secrets do Supabase.' }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const recipientName = body.toName?.trim() || targetEmail.split('@')[0];
    const isAccessValidated = body.type === 'access_validated';

    const subject = isAccessValidated
      ? 'Acesso validado — Universo Paradiddle'
      : 'Bem-vindo ao Universo Paradiddle!';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; background:#07090e; color:#f8fafc; padding:32px; border-radius:16px; max-width:560px; margin:0 auto;">
        <h1 style="color:#f59e0b; margin:0 0 12px; font-size:22px;">Universo Paradiddle</h1>
        <p style="font-size:15px; line-height:1.6; color:#e2e8f0;">
          Olá, <strong>${recipientName}</strong>!
        </p>
        <p style="font-size:15px; line-height:1.6; color:#cbd5e1;">
          ${
            isAccessValidated
              ? 'Seu acesso ao aplicativo web <strong>Universo Paradiddle</strong> foi validado com sucesso.'
              : 'Seja muito bem-vindo ao aplicativo web <strong>Universo Paradiddle</strong>! Todos os módulos, partituras interativas e kits acústicos já estão liberados para você.'
          }
        </p>
        <p style="font-size:13px; color:#94a3b8; margin-top:24px;">
          Da técnica à criatividade — bons estudos na bateria!
        </p>
      </div>
    `;

    const brevoRes = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': brevoApiKey,
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: targetEmail, name: recipientName }],
        subject,
        htmlContent,
      }),
    });

    const brevoData = await brevoRes.json();
    if (!brevoRes.ok) {
      return new Response(JSON.stringify({ error: 'Falha ao enviar via Brevo', details: brevoData }), {
        status: brevoRes.status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ ok: true, messageId: brevoData.messageId ?? null }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Erro interno' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
