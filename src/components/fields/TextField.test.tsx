import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TextField from './TextField';
import TextareaField from './TextareaField';

describe('length limit', () => {
  it('caps a text field and counts what is used', () => {
    render(<TextField name="title" value="Pavasaris" maxLength={60} onChange={() => {}} />);
    expect(screen.getByLabelText('title')).toHaveAttribute('maxLength', '60');
    expect(screen.getByText('9 / 60')).toBeInTheDocument();
  });

  it('caps a textarea the same way', () => {
    render(<TextareaField name="summary" value="" maxLength={160} onChange={() => {}} />);
    expect(screen.getByLabelText('summary')).toHaveAttribute('maxLength', '160');
    expect(screen.getByText('0 / 160')).toBeInTheDocument();
  });

  it('shows no counter without a limit', () => {
    render(<TextField name="title" value="Pavasaris" onChange={() => {}} />);
    expect(screen.queryByText(/\/ \d+$/)).toBeNull();
  });
});
