import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { MultipleSelectQuestion } from './MultipleSelectQuestion';

describe('MultipleSelectQuestion', () => {
  const options = ['useState', 'useEffect', 'useClass', 'useMemo'];
  const theme = 'light';

  it('renders all options', () => {
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[]}
        onToggleAnswer={() => {}}
        theme={theme}
      />
    );

    expect(screen.getByText('useState')).toBeInTheDocument();
    expect(screen.getByText('useEffect')).toBeInTheDocument();
    expect(screen.getByText('useClass')).toBeInTheDocument();
    expect(screen.getByText('useMemo')).toBeInTheDocument();
  });

  it('displays letter labels for unselected options', () => {
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[]}
        onToggleAnswer={() => {}}
        theme={theme}
      />
    );

    const buttons = screen.getAllByRole('button');

    expect(buttons[0]).toHaveTextContent('A');
    expect(buttons[1]).toHaveTextContent('B');
    expect(buttons[2]).toHaveTextContent('C');
    expect(buttons[3]).toHaveTextContent('D');
  });

  it('displays checkmarks for selected options', () => {
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[0, 2]}
        onToggleAnswer={() => {}}
        theme={theme}
      />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toHaveTextContent('✓');
    expect(buttons[1]).toHaveTextContent('B');
    expect(buttons[2]).toHaveTextContent('✓');
    expect(buttons[3]).toHaveTextContent('D');
  });

  it('calls onToggleAnswer with correct index when clicked', async () => {
    
    const handleToggle = vi.fn(); 
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[]}
        onToggleAnswer={handleToggle}
        theme={theme}
      />
    );

    const user = userEvent.setup();
    const firstOption = screen.getByText('useState');
    await user.click(firstOption);

    expect(handleToggle).toHaveBeenCalledWith(0);
  });

  it('applies light theme classes', () => {
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[]}
        onToggleAnswer={() => {}}
        theme="light"
      />
    );

    const buttons = screen.getAllByRole('button');
    // Проверяем, что есть классы для светлой темы
    expect(buttons[0].className).toContain('bg-white');
  });

  it('applies dark theme classes', () => {
    render(
      <MultipleSelectQuestion
        options={options}
        selectedAnswers={[]}
        onToggleAnswer={() => {}}
        theme="dark"
      />
    );

    const buttons = screen.getAllByRole('button');
    // Проверяем, что есть классы для темной темы
    expect(buttons[0].className).toContain('bg-gray-700');
  });

  it('returns null when options are undefined', () => {
    const { container } = render(
      <MultipleSelectQuestion
        options={undefined as any}
        selectedAnswers={[]}
        onToggleAnswer={() => {}}
        theme={theme}
      />
    );

    expect(container.firstChild).toBeNull();
  });
});