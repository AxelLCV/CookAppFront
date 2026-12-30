import { useTranslation } from 'react-i18next';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Card, Message } from '@/components/ui';
import { useErrorMessage } from '@/hooks/useErrorMessage';
import { acceptInvitation, declineInvitation, getMyInvitations } from '../api/households';
import { useHousehold } from '../hooks';
import type { Invitation } from '../types/household';

type InvitationsCardProps = { username: string; onJoined?: () => void };

/** The households that invited the user, and how to be invited. */
export function InvitationsCard({ username, onJoined }: InvitationsCardProps) {
  const { t } = useTranslation('profile');
  const errorMessage = useErrorMessage();
  const { refresh, setCurrentHousehold } = useHousehold();
  // Often opened while waiting for the invitation: it appears by itself.
  const { data: invitations = [], refetch } = useQuery({ queryKey: ['invitations'], queryFn: getMyInvitations, refetchInterval: 10_000 });

  const join = useMutation({
    mutationFn: async (invitation: Invitation) => {
      await acceptInvitation(invitation.id);
      setCurrentHousehold(invitation.household.id);
      await Promise.all([refresh(), refetch()]);
    },
    onSuccess: onJoined,
  });
  const decline = useMutation({ mutationFn: (invitation: Invitation) => declineInvitation(invitation.id), onSuccess: () => refetch() });
  const error = join.error ?? decline.error;

  return (
    <Card tone="soft">
      <div className="stack">
        <b>{t('household.join')}</b>
        {invitations.map((invitation) => (
          <div key={invitation.id} className="stack">
            <div>
              {invitation.invitedBy
                ? t('household.invitedBy', { user: invitation.invitedBy.username, household: invitation.household.name })
                : invitation.household.name}
            </div>
            <div className="row">
              <Button grow size="md" busy={join.isPending} onClick={() => join.mutate(invitation)}>{t('household.joinButton')}</Button>
              <Button grow size="md" variant="outline" busy={decline.isPending} onClick={() => decline.mutate(invitation)}>{t('household.decline')}</Button>
            </div>
          </div>
        ))}
        {invitations.length === 0 && <p>{t('household.askInvitation', { username })}</p>}
        {error && <Message tone="error">{errorMessage(error)}</Message>}
      </div>
    </Card>
  );
}
