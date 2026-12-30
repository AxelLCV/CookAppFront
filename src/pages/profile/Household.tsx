import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, ConfirmSheet, ListRow, Message, Section, Segmented, TextField } from '@/components/ui';
import { Screen } from '@/components/layout';
import { ROUTES } from '@/config/routes';
import { useAuth } from '@/features/auth';
import {
  cancelInvitation, CreateHouseholdCard, deleteHousehold, getInvitations, InvitationsCard, invite, removeMember, renameHousehold, updateMember, useHousehold,
  type Household as HouseholdType,
  type HouseholdMember,
} from '@/features/household';
import { useErrorMessage } from '@/hooks/useErrorMessage';

export function Household() {
  const { t } = useTranslation('profile');
  const { user } = useAuth();
  const { households, currentHousehold, setCurrentHousehold } = useHousehold();
  return (
    <Screen
      title={currentHousehold?.name ?? t('household.title')}
      subtitle={t('household.shared')}
      back={{ to: ROUTES.PROFILE, label: t('title') }}
      header={
        households.length > 1 && currentHousehold && (
          <Segmented label={t('household.which')} value={currentHousehold.id} options={households.map((item) => ({ value: item.id, label: item.name }))} onChange={setCurrentHousehold} />
        )
      }
    >
      {currentHousehold ? <Members key={currentHousehold.id} household={currentHousehold} /> : <CreateHouseholdCard />}
      <InvitationsCard username={user?.username ?? ''} />
    </Screen>
  );
}

type Open = { type: 'member'; member: HouseholdMember } | { type: 'rename' } | { type: 'leave' } | { type: 'delete' };

function Members({ household }: { household: HouseholdType }) {
  const { t } = useTranslation('profile');
  const { user } = useAuth();
  const { refresh } = useHousehold();
  const [open, setOpen] = useState<Open | null>(null);
  const [name, setName] = useState(household.name);
  const isOwner = household.members.some((member) => member.userId === user?.id && member.role === 'OWNER');

  // Every change here is a request, then the household again.
  const change = useMutation({
    mutationFn: async (request: () => Promise<unknown>) => {
      await request();
      await refresh();
    },
    onSuccess: () => setOpen(null),
  });
  const show = (next: Open) => {
    change.reset();
    setOpen(next);
  };
  const sheet = { busy: change.isPending, error: change.error, onClose: () => setOpen(null) };

  return (
    <>
      <Section title={t('household.members')}>
        <div>
          {household.members.map((member) => (
            <ListRow
              key={member.userId}
              title={member.userId === user?.id ? t('household.you', { name: member.user.username }) : member.user.username}
              subtitle={t(`household.roles.${member.role}`)}
              onClick={isOwner && member.userId !== user?.id ? () => show({ type: 'member', member }) : undefined}
            />
          ))}
        </div>
      </Section>
      {isOwner && <Invite household={household} />}
      <div className="stack">
        {isOwner && <Button variant="soft" size="md" onClick={() => show({ type: 'rename' })}>{t('household.rename')}</Button>}
        {household.members.length > 1 && <Button variant="soft" size="md" onClick={() => show({ type: 'leave' })}>{t('household.leave')}</Button>}
        {isOwner && <Button variant="plain" size="md" onClick={() => show({ type: 'delete' })}>{t('household.delete')}</Button>}
      </div>

      {open?.type === 'member' && (
        <ConfirmSheet {...sheet} title={open.member.user.username} confirmLabel={t('household.remove')} onConfirm={() => change.mutate(() => removeMember(household.id, open.member.userId))}>
          <Button
            variant="outline"
            busy={change.isPending}
            onClick={() => change.mutate(() => updateMember(household.id, open.member.userId, open.member.role === 'OWNER' ? 'MEMBER' : 'OWNER'))}
          >
            {open.member.role === 'OWNER' ? t('household.makeMember') : t('household.makeOwner')}
          </Button>
        </ConfirmSheet>
      )}
      {open?.type === 'rename' && (
        <ConfirmSheet {...sheet} title={t('household.rename')} confirmLabel={t('common:save')} disabled={!name.trim()} onConfirm={() => change.mutate(() => renameHousehold(household.id, name.trim()))}>
          <TextField label={t('household.name')} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} />
        </ConfirmSheet>
      )}
      {open?.type === 'leave' && (
        <ConfirmSheet {...sheet} title={t('household.leave')} confirmLabel={t('household.leave')} onConfirm={() => change.mutate(() => removeMember(household.id, user!.id))}>
          <p>{t('household.leaveText')}</p>
        </ConfirmSheet>
      )}
      {open?.type === 'delete' && (
        <ConfirmSheet {...sheet} title={t('household.delete')} confirmLabel={t('common:delete')} onConfirm={() => change.mutate(() => deleteHousehold(household.id))}>
          <p>{t('household.deleteText')}</p>
        </ConfirmSheet>
      )}
    </>
  );
}

function Invite({ household }: { household: HouseholdType }) {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const [username, setUsername] = useState('');
  const { data: invitations = [], refetch } = useQuery({ queryKey: ['household-invitations', household.id], queryFn: () => getInvitations(household.id) });
  const send = useMutation({
    mutationFn: () => invite(household.id, username.trim()),
    onSuccess: () => {
      setUsername('');
      return refetch();
    },
  });
  const cancel = useMutation({ mutationFn: (id: number) => cancelInvitation(household.id, id), onSuccess: () => refetch() });
  const error = send.error ?? cancel.error;

  return (
    <Section title={t('household.invite')}>
      <form
        className="row"
        onSubmit={(event) => {
          event.preventDefault();
          if (username.trim()) send.mutate();
        }}
      >
        <TextField label={t('household.username')} hideLabel placeholder={t('household.username')} autoCapitalize="none" value={username} onChange={(event) => setUsername(event.target.value)} />
        <Button type="submit" size="md" busy={send.isPending}>{t('household.send')}</Button>
      </form>
      {error && <Message tone="error">{errorMessage(error)}</Message>}
      <div>
        {invitations.map((invitation) => (
          <ListRow
            key={invitation.id}
            title={invitation.user.username}
            subtitle={t('household.waiting')}
            detail={<Button size="sm" variant="soft" busy={cancel.isPending} onClick={() => cancel.mutate(invitation.id)}>{t('common:cancel')}</Button>}
          />
        ))}
      </div>
    </Section>
  );
}
