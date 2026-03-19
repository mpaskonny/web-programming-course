interface Props {
  current: number;
  total: number;
  theme: 'light' | 'dark';  // ДОБАВЛЯЕМ
}

export function QuizProgress({ current, total, theme }: Props) {
  const percentage = ((current + 1) / total) * 100;
  
  // Цвета в зависимости от темы
  const textColor = theme === 'light' ? 'text-gray-600' : 'text-gray-400';
  const bgBar = theme === 'light' ? 'bg-gray-200' : 'bg-gray-700';
  const fillBar = theme === 'light' ? 'bg-blue-500' : 'bg-purple-500';

  return (
    <div className="mb-4">
      <div className={`flex justify-between text-sm ${textColor} mb-2`}>
        <span>Вопрос {current + 1} из {total}</span>
        <span>{Math.round(percentage)}%</span>
      </div>
      <div className={`w-full ${bgBar} rounded-full h-2`}>
        <div
          className={`${fillBar} h-2 rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}