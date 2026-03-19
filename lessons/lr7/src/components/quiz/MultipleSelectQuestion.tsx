import { observer } from 'mobx-react-lite';

interface Props {
  options: string[];  // Вместо question: Question
  selectedAnswers: number[];
  onToggleAnswer: (index: number) => void;
  theme: 'light' | 'dark';  // ДОБАВЛЯЕМ
}

export const MultipleSelectQuestion = observer(({
  options,
  selectedAnswers,
  onToggleAnswer,
  theme
}: Props) => {
  if (!options) return null;

  // Цвета в зависимости от темы
  const textColor = theme === 'light' ? 'text-gray-800' : 'text-white';
  const borderColor = theme === 'light' ? 'border-gray-300' : 'border-gray-600';
  const bgColor = theme === 'light' ? 'bg-white' : 'bg-gray-700';
  const selectedBg = theme === 'light' ? 'bg-blue-50' : 'bg-gray-600';
  const selectedBorder = theme === 'light' ? 'border-blue-500' : 'border-purple-500';

  return (
    <div className="space-y-2">
      {options.map((option, index) => {
        const isSelected = selectedAnswers.includes(index);
        return (
          <button
            key={index}
            onClick={() => onToggleAnswer(index)}
            className={`
              w-full text-left p-4 rounded border-2 transition-all
              ${isSelected 
                ? `${selectedBorder} ${selectedBg}` 
                : `${borderColor} ${bgColor} hover:border-gray-400`}
            `}
          >
            <span className="font-bold mr-3 text-lg">
              {isSelected ? '✓' : String.fromCharCode(65 + index)}
            </span>
            <span className={textColor}>{option}</span>
          </button>
        );
      })}
    </div>
  );
});