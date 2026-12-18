import { fireEvent, screen } from '@testing-library/react';

import { renderWithProviders } from '~/test/renderWithProviders';

import { DocsEmpty } from './DocsEmpty';

describe('DocsEmpty', () => {
  it('opens the upload menu and calls handleLocalClick when picking a local file', () => {
    const handleLocalClick = vi.fn();
    renderWithProviders(<DocsEmpty handleLocalClick={handleLocalClick} />);

    expect(screen.queryByText('docsEmpty.fromLocalFile')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'docsEmpty.upload' }));
    fireEvent.click(screen.getByRole('button', { name: 'docsEmpty.fromLocalFile' }));

    expect(handleLocalClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('docsEmpty.fromLocalFile')).not.toBeInTheDocument();
  });
});
