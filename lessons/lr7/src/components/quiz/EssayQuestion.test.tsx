import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { EssayQuestion } from './EssayQuestion';

describe('EssayQuestion', () => {
  const minLength = 50;
  const maxLength = 500;
  const theme = 'light';

  it('renders textarea', () => {
    render(
      <EssayQuestion
        value=""
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('displays character count', () => {
    render(
      <EssayQuestion
        value="Hello World"
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );
    expect(screen.getByText(/Символов: 11/)).toBeInTheDocument();
  });

  it('shows minimum length requirement', () => {
    render(
      <EssayQuestion
        value=""
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );
    expect(screen.getByText(/минимум: 50/)).toBeInTheDocument();
  });

  it('shows maximum length requirement', () => {
    render(
      <EssayQuestion
        value=""
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );
    expect(screen.getByText(/максимум: 500/)).toBeInTheDocument();
  });

  it('calls onChange when user types', async () => {
    const handleChange = vi.fn();
    render(
      <EssayQuestion
        value=""
        onChange={handleChange}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );
    const user = userEvent.setup();
    const textarea = screen.getByRole('textbox');
    
    await user.type(textarea, 'New text');

    expect(handleChange).toHaveBeenCalled();
  });

  it('displays current value in textarea', () => {
    const currentAnswer = 'This is my current answer';
    render(
      <EssayQuestion
        value={currentAnswer}
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );

    expect(screen.getByRole('textbox')).toHaveValue(currentAnswer);
  });

  // Дополнительный тест для проверки валидации
  it('shows error style when text is too short', () => {
    render(
      <EssayQuestion
        value="Short"
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );

    const counter = screen.getByText(/Символов: 5/);

    expect(counter.className).toContain('text-red-500');
  });

  it('shows normal style when text meets minimum length', () => {
    render(
      <EssayQuestion
        value="This is a sufficiently long text that meets the minimum length requirement of 50 characters"
        onChange={() => {}}
        minLength={minLength}
        maxLength={maxLength}
        theme={theme}
      />
    );

    const counter = screen.getByText(/Символов: \d+/);

    expect(counter.className).toContain('text-gray-500');
  });
});