import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { handlers, socket, io } = vi.hoisted(() => {
  const handlers = new Map();
  const socket = {
    connected: false,
    emit: vi.fn(),
    on: vi.fn((event, handler) => { handlers.set(event, handler); }),
    off: vi.fn(),
    disconnect: vi.fn(),
  };
  return { handlers, socket, io: vi.fn(() => socket) };
});

vi.mock('socket.io-client', () => ({ io }));
vi.mock('react-scroll-to-bottom', () => ({ default: ({ children }) => <div>{children}</div> }));

import Chat from './Chat.jsx';

const renderChat = () => render(
  <MemoryRouter initialEntries={['/chat?name=Maya&room=general']}>
    <Routes>
      <Route path="/chat" element={<Chat />} />
    </Routes>
  </MemoryRouter>
);

const trigger = (event, payload) => act(() => handlers.get(event)(payload));

describe('Chat', () => {
  beforeEach(() => {
    handlers.clear();
    socket.connected = false;
    vi.clearAllMocks();
  });

  it('parses name and room from the URL and joins the room once connected', async () => {
    renderChat();

    expect(await screen.findByText('general')).toBeTruthy();
    expect(socket.on).toHaveBeenCalledWith('connect', expect.any(Function));
    expect(socket.emit).not.toHaveBeenCalledWith('join', expect.anything(), expect.anything());

    trigger('connect');

    expect(socket.emit).toHaveBeenCalledWith('join', { name: 'Maya', room: 'general' }, expect.any(Function));
  });

  it('appends every incoming message without duplicating listeners', async () => {
    renderChat();
    trigger('connect');

    trigger('message', { user: 'admin', text: 'welcome' });
    trigger('message', { user: 'bob', text: 'hello there' });

    expect(await screen.findByText('welcome')).toBeTruthy();
    expect(screen.getByText('hello there')).toBeTruthy();
    expect(socket.on.mock.calls.filter(([event]) => event === 'message')).toHaveLength(1);
  });

  it('renders the room user list from roomData events', async () => {
    renderChat();
    trigger('connect');

    trigger('roomData', { room: 'general', users: [{ name: 'maya' }, { name: 'bob' }] });

    expect(await screen.findByText('People currently chatting:')).toBeTruthy();
    expect(screen.getByText('maya')).toBeTruthy();
    expect(screen.getByText('bob')).toBeTruthy();
  });

  it('disconnects the socket on unmount instead of emitting a disconnect event', () => {
    const { unmount } = renderChat();

    unmount();

    expect(socket.disconnect).toHaveBeenCalled();
    expect(socket.off).toHaveBeenCalledWith('connect', expect.any(Function));
    expect(socket.emit).not.toHaveBeenCalledWith('disconnect', expect.anything());
  });
});
