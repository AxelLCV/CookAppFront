import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation } from '@tanstack/react-query';
import { Button, Message, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import { useErrorMessage } from '@/hooks/useErrorMessage';

export function Login() {
  const { t } = useTranslation('auth');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const submit = useMutation({ mutationFn: () => login(form), onSuccess: () => navigate(ROUTES.PLAN, { replace: true }) });
  if (isAuthenticated) return <Navigate to={ROUTES.PLAN} replace />;

  return (
    <Screen tone="primary" title={t('login.title')} back={{ to: ROUTES.WELCOME, label: t('common:back') }}>
      <form
        className="stack-lg grow"
        onSubmit={(event) => {
          event.preventDefault();
          submit.mutate();
        }}
      >
        <TextField label={t('email')} type="email" required autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        <TextField label={t('password')} type="password" required autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        {submit.error && <Message tone="error">{errorMessage(submit.error)}</Message>}
        <div className="stack push-down">
          <Button type="submit" busy={submit.isPending}>{t('login.submit')}</Button>
          <Button to={ROUTES.REGISTER} variant="soft">{t('login.noAccount')}</Button>
        </div>
      </form>
    </Screen>
  );
}
