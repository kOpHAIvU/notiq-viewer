import { ApolloError } from '@apollo/client';
import { GraphQLError } from 'graphql';

import { createPageSaver } from './pageSaver';

const refused = new ApolloError({ graphQLErrors: [new GraphQLError('refused', { extensions: { code: 204 } })] });
const unreachable = new ApolloError({ networkError: new TypeError('Failed to fetch') });

const setup = () => {
  const save = vi.fn<(changes: object) => Promise<void>>().mockResolvedValue();
  const onStatus = vi.fn();
  return {
    save,
    onStatus,
    saver: createPageSaver<object>({ save, onStatus, merge: (older, newer) => ({ ...older, ...newer }) }),
  };
};

describe('createPageSaver', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('waits for a pause in typing and sends the last value', async () => {
    const { save, saver } = setup();
    saver.schedule({ title: 'a' }, 500);
    await vi.advanceTimersByTimeAsync(400);
    saver.schedule({ title: 'ab' }, 500);
    await vi.advanceTimersByTimeAsync(499);
    expect(save).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(save.mock.calls).toEqual([[{ title: 'ab' }]]);
  });

  it('sends one request at a time and merges what changed meanwhile', async () => {
    const { save, saver } = setup();
    let finishFirst = () => {};
    save.mockReturnValueOnce(
      new Promise((resolve) => {
        finishFirst = resolve;
      }),
    );

    saver.schedule({ isFavorite: true });
    saver.schedule({ fullWidth: true });
    saver.schedule({ title: 'b' });
    expect(save).toHaveBeenCalledTimes(1);

    finishFirst();
    await vi.advanceTimersByTimeAsync(0);
    expect(save.mock.calls).toEqual([[{ isFavorite: true }], [{ fullWidth: true, title: 'b' }]]);
  });

  it('says "saving" only when a save is slow', async () => {
    const { save, onStatus, saver } = setup();
    saver.schedule({ title: 'fast' });
    await vi.advanceTimersByTimeAsync(1000);
    expect(onStatus.mock.calls).toEqual([['saved']]);

    save.mockReturnValueOnce(new Promise((resolve) => setTimeout(resolve, 400)));
    saver.schedule({ title: 'slow' });
    await vi.advanceTimersByTimeAsync(400);
    expect(onStatus.mock.calls.slice(1)).toEqual([['saving'], ['saved']]);
  });

  it('keeps retrying without an answer, and newer changes win', async () => {
    const { save, onStatus, saver } = setup();
    save.mockRejectedValueOnce(unreachable).mockRejectedValueOnce(unreachable);

    saver.schedule({ title: 'a', isFavorite: true });
    await vi.advanceTimersByTimeAsync(0);
    expect(onStatus).toHaveBeenLastCalledWith('offline');
    saver.schedule({ title: 'b' });
    await vi.advanceTimersByTimeAsync(5000);

    expect(save).toHaveBeenLastCalledWith({ title: 'b', isFavorite: true });
    expect(save).toHaveBeenCalledTimes(3);
    expect(onStatus).toHaveBeenLastCalledWith('saved');
  });

  it('tries twice more when the server had a problem, then waits for Retry', async () => {
    const { save, onStatus, saver } = setup();
    save.mockRejectedValue(new ApolloError({ errorMessage: 'Internal error' }));

    saver.schedule({ title: 'a' });
    await vi.advanceTimersByTimeAsync(0);
    expect(onStatus).toHaveBeenLastCalledWith('saving');
    await vi.advanceTimersByTimeAsync(60_000);

    expect(save).toHaveBeenCalledTimes(3);
    expect(onStatus).toHaveBeenLastCalledWith('error');
    expect(saver.isDirty()).toBe(true);
  });

  it('sends nothing more once stopped', async () => {
    const { save, saver } = setup();
    save.mockRejectedValue(unreachable);
    saver.schedule({ title: 'a' });
    await vi.advanceTimersByTimeAsync(0);
    saver.stop();
    saver.schedule({ title: 'b' });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it('waits for Retry when the server refused', async () => {
    const { save, onStatus, saver } = setup();
    save.mockRejectedValueOnce(refused);

    saver.schedule({ title: 'a' });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(save).toHaveBeenCalledTimes(1);
    expect(onStatus).toHaveBeenLastCalledWith('error');

    await saver.flush();
    expect(save).toHaveBeenLastCalledWith({ title: 'a' });
    expect(onStatus).toHaveBeenLastCalledWith('saved');
  });
});
