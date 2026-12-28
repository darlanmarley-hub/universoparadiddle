import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supabase';

interface LoginScreenProps {
  initialMode?: 'login' | 'validate' | 'recover' | 'update-password';
  accessNotice?: string | null;
  onPasswordUpdated?: () => void;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-mail ainda não confirmado. Verifique sua caixa de entrada.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }
  if (lower.includes('token has expired') || lower.includes('otp_expired')) {
    return 'O código expirou. Solicite um novo código.';
  }
  if (lower.includes('invalid') && lower.includes('otp')) {
    return 'Código inválido. Confira os dígitos enviados para o seu e-mail.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (lower.includes('unable to validate email')) {
    return 'Informe um endereço de e-mail válido.';
  }
  return message;
}

export function LoginScreen({
  initialMode = 'login',
  accessNotice = null,
  onPasswordUpdated,
}: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'validate' | 'recover' | 'update-password'>(
    initialMode
  );
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [purchaseEmail, setPurchaseEmail] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>('');

  const [recoverEmail, setRecoverEmail] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = emailInput.trim();
    const password = passwordInput;

    if (!email || !email.includes('@')) {
      setErrorMsg('Informe um e-mail válido.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg('Informe sua senha (mínimo de 6 caracteres).');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message));
    }
  };

  const handleValidatePurchase = async (e: FormEvent) => {
    e.preventDefault();
    const email = purchaseEmail.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setErrorMsg('Informe um e-mail de compra válido para validar seu acesso.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { data, error } = await supabase.functions.invoke('validate-access', {
      body: {
        email,
        mode: 'welcome',
        redirectTo: window.location.origin,
        lang: 'pt',
      },
    });

    if (!error && data?.ok) {
      setLoading(false);
      setSuccessMsg(
        `Link de validação enviado para "${email}"! Verifique sua caixa de entrada ou spam para criar sua senha e entrar.`
      );
      return;
    }

    // If validate-access returned an explicit business error (not found / refunded / expired), show it
    const fnErrorMsg = (data as { error?: string } | null)?.error;
    if (fnErrorMsg) {
      setLoading(false);
      setErrorMsg(fnErrorMsg);
      return;
    }

    // Fallback to Supabase OTP if validate-access Edge Function is not deployed yet
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: window.location.origin,
      },
    });

    setLoading(false);
    if (otpError) {
      setErrorMsg(translateAuthError(otpError.message));
      return;
    }

    setOtpSent(true);
    setSuccessMsg(
      `Enviamos um link de acesso e um código de verificação para "${email}".`
    );
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const email = purchaseEmail.trim();
    const token = otpCode.trim();

    if (!token || token.length < 6) {
      setErrorMsg('Digite o código de 6 dígitos enviado para o seu e-mail.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message));
    }
  };

  const handleRecoverSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = recoverEmail.trim();
    if (!email || !email.includes('@')) {
      setErrorMsg('Informe o e-mail cadastrado para recuperar a senha.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { data, error: fnErr } = await supabase.functions.invoke('validate-access', {
      body: {
        email,
        mode: 'recovery',
        redirectTo: window.location.origin,
        lang: 'pt',
      },
    });

    if (!fnErr && data?.ok) {
      setLoading(false);
      setSuccessMsg(
        `Instruções de recuperação enviadas para "${email}". Verifique sua caixa de entrada ou spam.`
      );
      return;
    }

    const fnErrorMsg = (data as { error?: string } | null)?.error;
    if (fnErrorMsg) {
      setLoading(false);
      setErrorMsg(fnErrorMsg);
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message));
      return;
    }

    setSuccessMsg(
      `Instruções de recuperação enviadas para "${email}". Verifique sua caixa de entrada ou spam.`
    );
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message));
      return;
    }

    setSuccessMsg('Senha atualizada com sucesso!');
    onPasswordUpdated?.();
  };

  return (
    <div className="login-page">
      <div className="login-glow login-glow-1" aria-hidden="true" />
      <div className="login-glow login-glow-2" aria-hidden="true" />

      <div className="login-wrapper">
        {mode !== 'update-password' && (
          <>
            <p className="login-welcome-text">
              Bem-vindo ao{' '}
              <span className="login-welcome-brand">Universo Paradiddle</span>
              <span className="login-welcome-sub">
                Sua plataforma interativa de estudo e precisão na bateria.
              </span>
            </p>
            <div className="login-top-banner">
              <div className="login-top-banner-text">
                <Sparkles size={16} className="login-top-banner-icon" />
                <span>
                  {mode === 'validate'
                    ? 'Já possui login e senha?'
                    : 'Primeiro acesso?'}
                </span>
              </div>
              <button
                type="button"
                className="login-top-green-btn"
                disabled={loading}
                onClick={() => {
                  setErrorMsg(null);
                  setSuccessMsg(null);
                  setOtpSent(false);
                  setOtpCode('');
                  setMode(mode === 'validate' ? 'login' : 'validate');
                }}
              >
                <ShieldCheck size={16} />
                {mode === 'validate' ? 'FAÇA LOGIN' : 'VALIDAR ACESSO'}
              </button>
            </div>
          </>
        )}

        <div className="login-card">
          <div className="login-brand">
            <div className="login-logo-wrap">
              <img
                src="/icons/icon-512.png"
                alt="Logo Universo Paradiddle"
                className="login-logo"
              />
            </div>
            {mode !== 'validate' && (
              <>
                <h1 className="login-title">Universo Paradiddle</h1>
                <p className="login-subtitle">Da técnica à criatividade.</p>
              </>
            )}
          </div>

          {mode === 'validate' ? (
            !otpSent ? (
              <form className="login-form" onSubmit={handleValidatePurchase} noValidate>
                <div className="login-validate-head">
                  <h2>VALIDE SEU ACESSO</h2>
                  <p>
                    Informe o e-mail usado na compra para validar o seu acesso
                  </p>
                </div>

                {errorMsg && (
                  <div className="login-alert login-alert-error" role="alert">
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div className="login-alert login-alert-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="login-field">
                  <input
                    id="purchase-email"
                    type="email"
                    className="login-input login-input-plain"
                    placeholder="Seu e-mail de compra"
                    value={purchaseEmail}
                    onChange={(e) => {
                      setPurchaseEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  className="login-validate-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 size={18} className="spin" />
                  ) : (
                    <ShieldCheck size={18} />
                  )}
                  {loading ? 'VALIDANDO...' : 'VALIDAR E-MAIL DE COMPRA'}
                </button>
              </form>
            ) : (
              <form className="login-form" onSubmit={handleVerifyOtp} noValidate>
                <div className="login-validate-head">
                  <h2>CONFIRME O CÓDIGO</h2>
                  <p>
                    Digite o código enviado para <strong>{purchaseEmail}</strong> ou
                    abra o link no seu e-mail.
                  </p>
                </div>

                {errorMsg && (
                  <div className="login-alert login-alert-error" role="alert">
                    {errorMsg}
                  </div>
                )}

                {successMsg && (
                  <div className="login-alert login-alert-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>{successMsg}</span>
                  </div>
                )}

                {successMsg && (
                  <div className="login-alert login-alert-success" role="status">
                    <CheckCircle2 size={16} />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div className="login-field">
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    className="login-input login-input-plain login-otp-input"
                    placeholder="Código de verificação"
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  className="login-validate-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 size={18} className="spin" />
                  ) : (
                    <ShieldCheck size={18} />
                  )}
                  {loading ? 'VERIFICANDO...' : 'CONFIRMAR ACESSO'}
                </button>

                <button
                  type="button"
                  className="login-back-btn"
                  disabled={loading}
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode('');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                  }}
                >
                  <ArrowLeft size={15} />
                  Alterar e-mail de compra
                </button>
              </form>
            )
          ) : mode === 'login' ? (
            <form className="login-form" onSubmit={handleLoginSubmit} noValidate>
              {(errorMsg || accessNotice) && (
                <div className="login-alert login-alert-error" role="alert">
                  {errorMsg || accessNotice}
                </div>
              )}

              <div className="login-field">
                <label htmlFor="login-user" className="login-label">
                  E-mail
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-input-icon" />
                  <input
                    id="login-user"
                    type="email"
                    className="login-input"
                    placeholder="seu@email.com"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password" className="login-label">
                  Senha
                </label>
                <div className="login-input-wrap">
                  <Lock size={16} className="login-input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    placeholder="Digite sua senha"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    autoComplete="current-password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-enter-btn"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={18} className="spin" />
                ) : (
                  <ShieldCheck size={18} />
                )}
                {loading ? 'ENTRANDO...' : 'ENTRAR'}
              </button>

              <div className="login-actions-row">
                <button
                  type="button"
                  className="login-forgot-btn"
                  disabled={loading}
                  onClick={() => {
                    setMode('recover');
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setRecoverEmail(emailInput);
                  }}
                >
                  <KeyRound size={14} />
                  Recuperar senha
                </button>
              </div>
            </form>
          ) : mode === 'recover' ? (
            <form className="login-form" onSubmit={handleRecoverSubmit} noValidate>
              <div className="login-recover-head">
                <h2>Recuperar senha</h2>
                <p>
                  Digite o e-mail cadastrado para receber o link de redefinição de
                  senha.
                </p>
              </div>

              {errorMsg && (
                <div className="login-alert login-alert-error" role="alert">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="login-alert login-alert-success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="login-field">
                <label htmlFor="recover-user" className="login-label">
                  E-mail cadastrado
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-input-icon" />
                  <input
                    id="recover-user"
                    type="email"
                    className="login-input"
                    placeholder="seu@email.com"
                    value={recoverEmail}
                    onChange={(e) => {
                      setRecoverEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="login-enter-btn"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <KeyRound size={17} />
                )}
                {loading ? 'ENVIANDO...' : 'ENVIAR RECUPERAÇÃO'}
              </button>

              <button
                type="button"
                className="login-back-btn"
                disabled={loading}
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
              >
                <ArrowLeft size={15} />
                Voltar para o login
              </button>
            </form>
          ) : (
            <form className="login-form" onSubmit={handleUpdatePassword} noValidate>
              <div className="login-recover-head">
                <h2>Escolha sua senha</h2>
                <p>Coloque aqui a sua senha com pelo menos 6 dígitos.</p>
              </div>

              {errorMsg && (
                <div className="login-alert login-alert-error" role="alert">
                  {errorMsg}
                </div>
              )}

              {successMsg && (
                <div className="login-alert login-alert-success" role="status">
                  <CheckCircle2 size={16} />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="login-field">
                <div className="login-input-wrap">
                  <Lock size={16} className="login-input-icon" />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    placeholder="Mínimo 6 dígitos"
                    aria-label="Senha"
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-enter-btn"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={17} className="spin" />
                ) : (
                  <ShieldCheck size={17} />
                )}
                {loading ? 'SALVANDO...' : 'SALVAR NOVA SENHA'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
