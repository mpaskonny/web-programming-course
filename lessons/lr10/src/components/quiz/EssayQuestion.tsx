interface Props {
  value: string;              
  onChange: (text: string) => void;  
  minLength: number;
  maxLength: number;
  theme: 'light' | 'dark';
  
}

export function EssayQuestion({ 
  value, 
  onChange, 
  minLength, 
  maxLength, 
  theme 
}: Props) {
  const charCount = value.length;
  const isValid = charCount >= minLength;
  
  
  const textColor = theme === 'light' ? 'text-gray-800' : 'text-white';
  const borderColor = theme === 'light' ? 'border-gray-300' : 'border-gray-600';
  const bgColor = theme === 'light' ? 'bg-white' : 'bg-gray-700';
  const focusColor = theme === 'light' ? 'focus:border-blue-500' : 'focus:border-purple-500';

  return (
    <div className="space-y-2">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Введите развернутый ответ..."
        minLength={minLength}
        maxLength={maxLength}
        rows={10}
        className={`
          w-full p-4 border-2 rounded ${borderColor} ${bgColor} ${textColor}
          ${focusColor} focus:outline-none
        `}
      />
      <div className={`text-sm ${isValid ? 'text-gray-500' : 'text-red-500'}`}>
        Символов: {charCount}
        {minLength > 0 && ` (минимум: ${minLength})`}
        {` (максимум: ${maxLength})`}
      </div>
    </div>
  );
}