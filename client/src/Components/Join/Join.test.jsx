import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import Join from './Join';

const renderJoin = () => render(
  <MemoryRouter initialEntries={['/']}>
    <Route path="/" exact component={Join} />
    <Route path="/chat" render={({ location }) => <div>Joined: {location.search}</div>} />
  </MemoryRouter>
);

describe('Join', () => {
  it('does not navigate until both name and room are entered', () => {
    renderJoin();

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(screen.getByRole('heading', { name: 'Join' })).toBeTruthy();
    expect(screen.queryByText(/Joined:/)).toBeNull();
  });

  it('opens the chat route with the entered name and room', () => {
    renderJoin();

    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Maya' } });
    fireEvent.change(screen.getByPlaceholderText('Room'), { target: { value: 'general' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(screen.getByText('Joined: ?name=Maya&room=general')).toBeTruthy();
  });
});
