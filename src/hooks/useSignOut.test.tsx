import { fireEvent, screen } from '@testing-library/react';

import { ROUTERS } from '~/constants/routers';
import { readChanges, readDraft, writeChanges, writeDraft } from '~/services/pageStore';
import { mockRouter } from '~/test/navigation';
import { renderWithProviders } from '~/test/renderWithProviders';
import { trackUnsaved, untrackUnsaved } from '~/utils/unsavedChanges';

import { useSignOut } from './useSignOut';

function SignOut() {
  const signOut = useSignOut();
  return (
    <button
      onClick={() => {
        void signOut();
      }}
    >
      Sign out
    </button>
  );
}

it('saves what is left first, then leaves nothing for the next user', async () => {
  await writeDraft('p1', { blocks: [], baseVersion: 1, savedAt: 0 });
  await writeChanges('p1', { title: 'Secret' });
  const order: string[] = [];
  const holder = {
    flush: () => {
      order.push('flush');
      return Promise.resolve();
    },
    stop: () => {
      order.push('stop');
      untrackUnsaved(holder);
    },
  };
  trackUnsaved(holder);
  renderWithProviders(<SignOut />);

  fireEvent.click(screen.getByRole('button'));

  await vi.waitFor(() => expect(mockRouter.push).toHaveBeenCalledWith(ROUTERS.SIGN_IN));
  expect(order).toEqual(['flush', 'stop']);
  await vi.waitFor(async () => {
    expect(await readDraft('p1')).toBeUndefined();
    expect(await readChanges('p1')).toBeUndefined();
  });
});
