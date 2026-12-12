import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Message from './Message';

describe('Message', () => {
  it('renders the current user message as sent', () => {
    const { container } = render(
      <Message message={{ user: 'maya', text: 'Hello' }} name="Maya" />
    );

    expect(screen.getByText('Hello')).toBeTruthy();
    expect(container.querySelector('.messageContainer').classList.contains('justifyEnd')).toBe(true);
  });

  it('renders another user message as received', () => {
    const { container } = render(
      <Message message={{ user: 'alex', text: 'Hi there' }} name="Maya" />
    );

    expect(screen.getByText('alex')).toBeTruthy();
    expect(screen.getByText('Hi there')).toBeTruthy();
    expect(container.querySelector('.messageContainer').classList.contains('justifyStart')).toBe(true);
  });
});
