import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Button, Message, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { getLanguages, useAuth } from '@/features/auth';
import { useErrorMessage } from '@/hooks/useErrorMessage';

export function Register() {
  const { t, i18n } = useTranslation('auth');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const set = (change: Partial<typeof form>) => setForm({ ...form, ...change });

  const submit = useMutation({
    mutationFn: async () => {
      // The account starts in the language the app is shown in.
      const languages = await getLanguages();
      const languageId = languages.find((language) => language.code.slice(0, 2).toLowerCase() === i18n.language)?.id;
      await register({ ...form, username: form.username.trim(), languageId });
    },
    onSuccess: () => navigate(ROUTES.SIGNUP_HOUSEHOLD, { replace: true }),
  });

  return (
    <Screen tone="primary" title={t('register.title')} back={{ to: ROUTES.WELCOME, label: t('common:back') }}>
      <form
        className="stack-lg grow"
        onSubmit={(event) => {
          event.preventDefault();
          submit.mutate();
        }}
      >
        <TextField label={t('username')} hint={t('usernameHint')} required minLength={3} maxLength={30} autoComplete="username" value={form.username} onChange={(event) => set({ username: event.target.value })} />
        <TextField label={t('email')} type="email" required autoComplete="email" value={form.email} onChange={(event) => set({ email: event.target.value })} />
        <TextField label={t('password')} hint={t('passwordHint')} type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={(event) => set({ password: event.target.value })} />
        {submit.error && <Message tone="error">{errorMessage(submit.error)}</Message>}
        <div className="stack push-down">
          <Button type="submit" busy={submit.isPending}>{t('register.submit')}</Button>
          <Button to={ROUTES.LOGIN} variant="soft">{t('register.hasAccount')}</Button>
        </div>
      </form>
    </Screen>
  );
}
