import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

const { socket } = vi.hoisted(() => ({
  socket: { emit: vi.fn(), on: vi.fn(), off: vi.fn(), disconnect: vi.fn() },
}));

vi.mock('socket.io-client', () => ({ default: vi.fn(() => socket) }));
vi.mock('react-scroll-to-bottom', () => ({ default: ({ children }) => <div>{children}</div> }));

import Chat from './Chat.jsx';

describe('Chat', () => {
  it('parses name and room from the URL and joins the room', async () => {
    render(
      <MemoryRouter initialEntries={['/chat?name=Maya&room=general']}>
        <Routes>
          <Route path="/chat" element={<Chat />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText('general')).toBeTruthy();
    expect(socket.emit).toHaveBeenCalledWith('join', { name: 'Maya', room: 'general' }, expect.any(Function));
  });
});
