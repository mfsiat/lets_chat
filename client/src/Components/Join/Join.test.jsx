import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import Join from './Join';

const ChatRoute = () => {
  const { search } = useLocation();
  return <div>Joined: {search}</div>;
};

const renderJoin = () => render(
  <MemoryRouter initialEntries={['/']}>
    <Routes>
      <Route path="/" element={<Join />} />
      <Route path="/chat" element={<ChatRoute />} />
    </Routes>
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

  it('encodes names and rooms in the chat URL', () => {
    renderJoin();

    fireEvent.change(screen.getByPlaceholderText('Name'), { target: { value: 'Maya Rose' } });
    fireEvent.change(screen.getByPlaceholderText('Room'), { target: { value: 'team chat' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(screen.getByText('Joined: ?name=Maya%20Rose&room=team%20chat')).toBeTruthy();
  });
});
