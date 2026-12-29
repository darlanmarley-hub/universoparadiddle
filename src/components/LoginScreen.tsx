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
import type { AppLanguage } from '../i18n/translations';

interface LoginScreenProps {
  initialMode?: 'login' | 'validate' | 'recover' | 'update-password';
  accessNotice?: string | null;
  onPasswordUpdated?: () => void;
  language?: AppLanguage;
  onLanguageChange?: (lang: AppLanguage) => void;
}

function translateAuthError(message: string, lang: AppLanguage): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return lang === 'en' ? 'Incorrect email or password.' : 'E-mail ou senha incorretos.';
  }
  if (lower.includes('email not confirmed')) {
    return lang === 'en'
      ? 'Email not confirmed yet. Check your inbox.'
      : 'E-mail ainda não confirmado. Verifique sua caixa de entrada.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return lang === 'en'
      ? 'Too many attempts in a row. Wait a moment and try again.'
      : 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }
  if (lower.includes('token has expired') || lower.includes('otp_expired')) {
    return lang === 'en'
      ? 'The code has expired. Request a new one.'
      : 'O código expirou. Solicite um novo código.';
  }
  if (lower.includes('invalid') && lower.includes('otp')) {
    return lang === 'en'
      ? 'Invalid code. Check the digits sent to your email.'
      : 'Código inválido. Confira os dígitos enviados para o seu e-mail.';
  }
  if (lower.includes('password should be at least')) {
    return lang === 'en'
      ? 'Password must be at least 6 characters.'
      : 'A senha deve ter pelo menos 6 caracteres.';
  }
  if (lower.includes('unable to validate email')) {
    return lang === 'en'
      ? 'Enter a valid email address.'
      : 'Informe um endereço de e-mail válido.';
  }
  return message;
}

export function LoginScreen({
  initialMode = 'login',
  accessNotice = null,
  onPasswordUpdated,
  language: externalLang,
  onLanguageChange,
}: LoginScreenProps) {
  const [internalLang, setInternalLang] = useState<AppLanguage>(() => {
    return localStorage.getItem('universo-paradiddle:language') === 'en' ? 'en' : 'pt';
  });
  const lang = externalLang ?? internalLang;
  const setLang = (next: AppLanguage) => {
    setInternalLang(next);
    localStorage.setItem('universo-paradiddle:language', next);
    onLanguageChange?.(next);
  };
  const isEn = lang === 'en';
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
      setErrorMsg(isEn ? 'Enter a valid email.' : 'Informe um e-mail válido.');
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg(
        isEn
          ? 'Enter your password (at least 6 characters).'
          : 'Informe sua senha (mínimo de 6 caracteres).'
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message, lang));
    }
  };

  const handleValidatePurchase = async (e: FormEvent) => {
    e.preventDefault();
    const email = purchaseEmail.trim();
    if (!email || !email.includes('@') || !email.includes('.')) {
      setErrorMsg(
        isEn
          ? 'Enter a valid purchase email to validate your access.'
          : 'Informe um e-mail de compra válido para validar seu acesso.'
      );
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
        lang,
      },
    });

    if (!error && data?.ok) {
      setLoading(false);
      setSuccessMsg(
        isEn
          ? `Validation link sent to "${email}"! Check your inbox or spam to create your password and sign in.`
          : `Link de validação enviado para "${email}"! Verifique sua caixa de entrada ou spam para criar sua senha e entrar.`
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
      setErrorMsg(translateAuthError(otpError.message, lang));
      return;
    }

    setOtpSent(true);
    setSuccessMsg(
      isEn
        ? `We sent an access link and a verification code to "${email}".`
        : `Enviamos um link de acesso e um código de verificação para "${email}".`
    );
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    const email = purchaseEmail.trim();
    const token = otpCode.trim();

    if (!token || token.length < 6) {
      setErrorMsg(
        isEn
          ? 'Enter the 6-digit code sent to your email.'
          : 'Digite o código de 6 dígitos enviado para o seu e-mail.'
      );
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
      setErrorMsg(translateAuthError(error.message, lang));
    }
  };

  const handleRecoverSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const email = recoverEmail.trim();
    if (!email || !email.includes('@')) {
      setErrorMsg(
        isEn
          ? 'Enter your registered email to recover your password.'
          : 'Informe o e-mail cadastrado para recuperar a senha.'
      );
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
        lang,
      },
    });

    if (!fnErr && data?.ok) {
      setLoading(false);
      setSuccessMsg(
        isEn
          ? `Recovery instructions sent to "${email}". Check your inbox or spam.`
          : `Instruções de recuperação enviadas para "${email}". Verifique sua caixa de entrada ou spam.`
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
      setErrorMsg(translateAuthError(error.message, lang));
      return;
    }

    setSuccessMsg(
      isEn
        ? `Recovery instructions sent to "${email}". Check your inbox or spam.`
        : `Instruções de recuperação enviadas para "${email}". Verifique sua caixa de entrada ou spam.`
    );
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setErrorMsg(
        isEn
          ? 'New password must be at least 6 characters.'
          : 'A nova senha deve ter pelo menos 6 caracteres.'
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.updateUser({ password: newPassword });

    setLoading(false);
    if (error) {
      setErrorMsg(translateAuthError(error.message, lang));
      return;
    }

    setSuccessMsg(isEn ? 'Password updated successfully!' : 'Senha atualizada com sucesso!');
    onPasswordUpdated?.();
  };

  return (
    <div className="login-page">
      <div className="login-glow login-glow-1" aria-hidden="true" />
      <div className="login-glow login-glow-2" aria-hidden="true" />

      <div className="login-wrapper">
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '10px' }}>
          <div className="notation-toggle" role="group" aria-label="Selecionar idioma">
            <button
              type="button"
              className={`notation-btn ${lang === 'pt' ? 'active' : ''}`}
              onClick={() => setLang('pt')}
            >
              Português
            </button>
            <button
              type="button"
              className={`notation-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => setLang('en')}
            >
              English
            </button>
          </div>
        </div>

        {mode !== 'update-password' && (
          <>
            <p className="login-welcome-text">
              {isEn ? 'Welcome to ' : 'Bem-vindo ao '}
              <span className="login-welcome-brand">Universo Paradiddle</span>
              <span className="login-welcome-sub">
                {isEn
                  ? 'Your interactive platform for drum study and precision.'
                  : 'Sua plataforma interativa de estudo e precisão na bateria.'}
              </span>
            </p>
            <div className="login-top-banner">
              <div className="login-top-banner-text">
                <Sparkles size={16} className="login-top-banner-icon" />
                <span>
                  {mode === 'validate'
                    ? isEn
                      ? 'Already have an account?'
                      : 'Já possui login e senha?'
                    : isEn
                      ? 'First access?'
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
                {mode === 'validate'
                  ? isEn
                    ? 'SIGN IN'
                    : 'FAÇA LOGIN'
                  : isEn
                    ? 'VALIDATE ACCESS'
                    : 'VALIDAR ACESSO'}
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
                <p className="login-subtitle">
                  {isEn ? 'From technique to creativity.' : 'Da técnica à criatividade.'}
                </p>
              </>
            )}
          </div>

          {mode === 'validate' ? (
            !otpSent ? (
              <form className="login-form" onSubmit={handleValidatePurchase} noValidate>
                <div className="login-validate-head">
                  <h2>{isEn ? 'VALIDATE YOUR ACCESS' : 'VALIDE SEU ACESSO'}</h2>
                  <p>
                    {isEn
                      ? 'Enter the email used for your purchase to validate access'
                      : 'Informe o e-mail usado na compra para validar o seu acesso'}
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
                    placeholder={isEn ? 'Your purchase email' : 'Seu e-mail de compra'}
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
                  {loading
                    ? isEn
                      ? 'VALIDATING...'
                      : 'VALIDANDO...'
                    : isEn
                      ? 'VALIDATE PURCHASE EMAIL'
                      : 'VALIDAR E-MAIL DE COMPRA'}
                </button>
              </form>
            ) : (
              <form className="login-form" onSubmit={handleVerifyOtp} noValidate>
                <div className="login-validate-head">
                  <h2>{isEn ? 'CONFIRM THE CODE' : 'CONFIRME O CÓDIGO'}</h2>
                  <p>
                    {isEn ? 'Enter the code sent to ' : 'Digite o código enviado para '}
                    <strong>{purchaseEmail}</strong>
                    {isEn
                      ? ' or open the link in your email.'
                      : ' ou abra o link no seu e-mail.'}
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
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    className="login-input login-input-plain login-otp-input"
                    placeholder={isEn ? 'Verification code' : 'Código de verificação'}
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
                  {loading
                    ? isEn
                      ? 'VERIFYING...'
                      : 'VERIFICANDO...'
                    : isEn
                      ? 'CONFIRM ACCESS'
                      : 'CONFIRMAR ACESSO'}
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
                  {isEn ? 'Change purchase email' : 'Alterar e-mail de compra'}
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
                  {isEn ? 'Email' : 'E-mail'}
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-input-icon" />
                  <input
                    id="login-user"
                    type="email"
                    className="login-input"
                    placeholder={isEn ? 'your@email.com' : 'seu@email.com'}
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
                  {isEn ? 'Password' : 'Senha'}
                </label>
                <div className="login-input-wrap">
                  <Lock size={16} className="login-input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    placeholder={isEn ? 'Enter your password' : 'Digite sua senha'}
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
                {loading ? (isEn ? 'SIGNING IN...' : 'ENTRANDO...') : isEn ? 'SIGN IN' : 'ENTRAR'}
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
                  {isEn ? 'Forgot password' : 'Recuperar senha'}
                </button>
              </div>
            </form>
          ) : mode === 'recover' ? (
            <form className="login-form" onSubmit={handleRecoverSubmit} noValidate>
              <div className="login-recover-head">
                <h2>{isEn ? 'Recover password' : 'Recuperar senha'}</h2>
                <p>
                  {isEn
                    ? 'Enter your registered email to receive a password reset link.'
                    : 'Digite o e-mail cadastrado para receber o link de redefinição de senha.'}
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
                  {isEn ? 'Registered email' : 'E-mail cadastrado'}
                </label>
                <div className="login-input-wrap">
                  <Mail size={16} className="login-input-icon" />
                  <input
                    id="recover-user"
                    type="email"
                    className="login-input"
                    placeholder={isEn ? 'your@email.com' : 'seu@email.com'}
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
                {loading
                  ? isEn
                    ? 'SENDING...'
                    : 'ENVIANDO...'
                  : isEn
                    ? 'SEND RECOVERY LINK'
                    : 'ENVIAR RECUPERAÇÃO'}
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
                {isEn ? 'Back to login' : 'Voltar para o login'}
              </button>
            </form>
          ) : (
            <form className="login-form" onSubmit={handleUpdatePassword} noValidate>
              <div className="login-recover-head">
                <h2>{isEn ? 'Choose your password' : 'Escolha sua senha'}</h2>
                <p>
                  {isEn
                    ? 'Enter your password with at least 6 characters.'
                    : 'Coloque aqui a sua senha com pelo menos 6 dígitos.'}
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
                <div className="login-input-wrap">
                  <Lock size={16} className="login-input-icon" />
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    className="login-input login-input-password"
                    placeholder={isEn ? 'At least 6 characters' : 'Mínimo 6 dígitos'}
                    aria-label={isEn ? 'Password' : 'Senha'}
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
                {loading
                  ? isEn
                    ? 'SAVING...'
                    : 'SALVANDO...'
                  : isEn
                    ? 'SAVE PASSWORD'
                    : 'SALVAR SENHA'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
