import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, ConfirmSheet, ListRow, Message, QueryView, Section, SelectField, TextField } from '@/components/ui';
import { Avatar, Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { changePassword, deleteAccount, endSession, getLanguages, getSessions, updateProfile, useAuth } from '@/features/auth';
import { PhotoField } from '@/features/photo';
import { useDateFormat } from '@/hooks/useDateFormat';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { isTranslated } from '@/i18n';

type Form = 'username' | 'email' | 'password' | 'delete';

export function Account() {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const navigate = useNavigate();
  const { user, refreshUser, logout } = useAuth();
  const [form, setForm] = useState<Form | null>(null);
  const { data: languages = [] } = useQuery({ queryKey: ['languages'], queryFn: getLanguages, staleTime: Infinity });
  const update = useMutation({
    mutationFn: async (change: Parameters<typeof updateProfile>[0]) => {
      await updateProfile(change);
      await refreshUser();
    },
  });
  if (!user) return null;
  const close = () => setForm(null);

  return (
    <Screen title={t('account.title')} back={{ to: ROUTES.PROFILE, label: t('title') }}>
      <div className="row">
        <PhotoField label={t('account.photo')} onChange={(avatar) => update.mutate({ avatar })}>
          <Avatar name={user.username} image={user.avatar} size={92} />
        </PhotoField>
        <span className="muted">{t('account.photoHint')}</span>
      </div>
      {update.error && <Message tone="error">{errorMessage(update.error)}</Message>}
      <div>
        <ListRow title={t('account.username')} subtitle={user.username} onClick={() => setForm('username')} />
        <ListRow title={t('account.email')} subtitle={user.email ?? ''} onClick={() => setForm('email')} />
        <ListRow title={t('account.password')} subtitle={t('account.passwordHint')} onClick={() => setForm('password')} />
      </div>
      {languages.length > 0 && (
        <SelectField
          label={t('account.language')}
          disabled={update.isPending}
          value={user.languageId ?? ''}
          options={languages.filter((language) => isTranslated(language.code)).map((language) => ({ value: language.id, label: language.nativeName }))}
          onChange={(event) => update.mutate({ languageId: Number(event.target.value) })}
        />
      )}
      <Devices />
      <div className="stack">
        <Button variant="soft" onClick={() => logout().then(() => navigate(ROUTES.WELCOME, { replace: true }))}>{t('account.logout')}</Button>
        <Button variant="plain" size="md" onClick={() => setForm('delete')}>{t('account.delete')}</Button>
      </div>
      {form === 'username' && <UsernameSheet value={user.username} onClose={close} />}
      {form === 'email' && <EmailSheet value={user.email ?? ''} onClose={close} />}
      {form === 'password' && <PasswordSheet onClose={close} />}
      {form === 'delete' && <DeleteSheet onClose={close} />}
    </Screen>
  );
}

function Devices() {
  const { t } = useTranslation('profile');
  const { longDay } = useDateFormat();
  const query = useQuery({ queryKey: ['sessions'], queryFn: getSessions });
  const end = useMutation({ mutationFn: endSession, onSuccess: () => query.refetch() });
  return (
    <Section title={t('account.devices')}>
      <QueryView query={query}>
        {(sessions) => (
          <div>
            {sessions.map((session) => (
              <ListRow
                key={session.id}
                title={session.deviceName ?? t('account.unknownDevice')}
                subtitle={session.isCurrent ? t('account.thisDevice') : t('account.lastUsed', { day: longDay((session.lastUsedAt ?? session.createdAt).slice(0, 10)) })}
                detail={!session.isCurrent && <Button size="sm" variant="soft" busy={end.isPending} onClick={() => end.mutate(session.id)}>{t('account.endSession')}</Button>}
              />
            ))}
          </div>
        )}
      </QueryView>
    </Section>
  );
}

type SheetProps = { onClose: () => void };

function UsernameSheet({ value, onClose }: SheetProps & { value: string }) {
  const { t } = useTranslation('profile');
  const { refreshUser } = useAuth();
  const [username, setUsername] = useState(value);
  const save = useMutation({ mutationFn: () => updateProfile({ username: username.trim() }).then(refreshUser), onSuccess: onClose });
  return (
    <ConfirmSheet title={t('account.username')} confirmLabel={t('common:save')} disabled={username.trim().length < 3} busy={save.isPending} error={save.error} onConfirm={() => save.mutate()} onClose={onClose}>
      <TextField label={t('account.username')} maxLength={30} value={username} onChange={(event) => setUsername(event.target.value)} />
    </ConfirmSheet>
  );
}

function EmailSheet({ value, onClose }: SheetProps & { value: string }) {
  const { t } = useTranslation('profile');
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState(value);
  const [currentPassword, setCurrentPassword] = useState('');
  const save = useMutation({ mutationFn: () => updateProfile({ email: email.trim(), currentPassword }).then(refreshUser), onSuccess: onClose });
  return (
    <ConfirmSheet title={t('account.email')} confirmLabel={t('common:save')} disabled={!email.includes('@') || !currentPassword} busy={save.isPending} error={save.error} onConfirm={() => save.mutate()} onClose={onClose}>
      <TextField label={t('account.email')} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      <TextField label={t('account.currentPassword')} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
    </ConfirmSheet>
  );
}

function PasswordSheet({ onClose }: SheetProps) {
  const { t } = useTranslation('profile');
  const { replaceSession } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  // The other devices are signed out, and this one gets a new session.
  const save = useMutation({ mutationFn: () => changePassword({ currentPassword, newPassword }).then(replaceSession), onSuccess: onClose });
  return (
    <ConfirmSheet title={t('account.password')} confirmLabel={t('common:save')} disabled={!currentPassword || newPassword.length < 6} busy={save.isPending} error={save.error} onConfirm={() => save.mutate()} onClose={onClose}>
      <TextField label={t('account.currentPassword')} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
      <TextField label={t('account.newPassword')} hint={t('account.newPasswordHint')} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
    </ConfirmSheet>
  );
}

function DeleteSheet({ onClose }: SheetProps) {
  const { t } = useTranslation('profile');
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [password, setPassword] = useState('');
  const remove = useMutation({
    mutationFn: () => deleteAccount(password).then(logout),
    onSuccess: () => navigate(ROUTES.WELCOME, { replace: true }),
  });
  return (
    <ConfirmSheet title={t('account.delete')} confirmLabel={t('account.delete')} disabled={!password} busy={remove.isPending} error={remove.error} onConfirm={() => remove.mutate()} onClose={onClose}>
      <p>{t('account.deleteText')}</p>
      <TextField label={t('account.currentPassword')} type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
    </ConfirmSheet>
  );
}
