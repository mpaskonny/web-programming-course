import { observer } from 'mobx-react-lite';
import { useState } from "react";
import { gameStore } from '../stores/gameStore';
import { useUIStore } from '../stores/uiStore';
import { QuizButton } from '../components/quiz/QuizButton';
import { QuizProgress } from '../components/quiz/QuizProgress';
import { MultipleSelectQuestion } from '../components/quiz/MultipleSelectQuestion';
import { EssayQuestion } from '../components/quiz/EssayQuestion';
import { usePostApiSessions, usePostApiSessionsSessionIdAnswers, usePostApiSessionsSessionIdSubmit } from '../../generated/api/sessions/sessions';

const Task4 = observer(() => {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [essayText, setEssayText] = useState("");
  const [serverFinalResult, setServerFinalResult] = useState<any | null>(null);

  const createSession = usePostApiSessions();
  const submitAnswer = usePostApiSessionsSessionIdAnswers();
  const submitSession = usePostApiSessionsSessionIdSubmit();

  const { gameStatus, currentQuestion, selectedAnswers} = gameStore;

  const theme = useUIStore((state) => state.theme);
  const toggleTheme = useUIStore((state) => state.toggleTheme);

  const bgGradient = theme === 'light'
    ? 'from-purple-500 to-indigo-600'
    : 'from-gray-900 to-black';
  const cardBg = theme === 'light' ? 'bg-white' : 'bg-gray-800';
  const textColor = theme === 'light' ? 'text-gray-800' : 'text-white';
  const mutedText = theme === 'light' ? 'text-gray-600' : 'text-gray-400';
  const primaryColor = theme === 'light' ? 'bg-purple-600' : 'bg-purple-700';
  const primaryHover = theme === 'light' ? 'hover:bg-purple-700' : 'hover:bg-purple-800';

  const handleStartGame = () => {
    createSession.mutate(
      { data: { questionCount: 5, difficulty: "medium" } },
      {
        onSuccess: (data: any) => {
          setSessionId(data.sessionId);
          setServerFinalResult(null);
          gameStore.setQuestionsFromAPI(data.questions);
          gameStore.startGame();
        }
      }
    );
  };

  const finishSessionOnServer = () => {
    if (!sessionId) {
      gameStore.finishGame();
      return;
    }

    submitSession.mutate(
      { sessionId },
      {
        onSuccess: (resp: any) => {
          console.log("SESSION_FINAL:", resp);
          setServerFinalResult(resp);
          gameStore.finishGame();
        },
        onError: () => gameStore.finishGame()
      }
    );
  };

  const handleClickNext = () => {
    if (!sessionId || !currentQuestion) return;

    if (currentQuestion.type === "essay" && essayText.trim().length === 0) return;
    if (currentQuestion.type !== "essay" && selectedAnswers.length === 0) return;

    const payload = {
      questionId: currentQuestion.id.toString(),
      selectedOptions: currentQuestion.type === "essay" ? [] : selectedAnswers,
      text: currentQuestion.type === "essay" ? essayText : undefined
    };

    submitAnswer.mutate(
      { sessionId, data: payload },
      {
        onSuccess: (resp: any) => {
          console.log("ANSWER_RESPONSE:", resp);

          const answers = resp.answers ?? [];
          const last = answers[answers.length - 1];

          const isCorrect = last?.status === "correct";
          const points = last?.pointsEarned ?? 0;

          gameStore.saveCurrentAnswer();
          gameStore.updateAnswerResult(isCorrect, points);

          const wasLast = gameStore.isLastQuestion;

          gameStore.nextQuestion();
          setEssayText("");

          if (wasLast) finishSessionOnServer();
        },
        onError: () => {
          const wasLast = gameStore.isLastQuestion;

          gameStore.saveCurrentAnswer();
          gameStore.updateAnswerResult(false, 0);

          gameStore.nextQuestion();
          setEssayText("");

          if (wasLast) finishSessionOnServer();
        }
      }
    );
  };

  if (gameStatus === 'idle') {
    return (
      <div className={`min-h-screen bg-gradient-to-br ${bgGradient} flex items-center justify-center p-4`}>
        <div className={`${cardBg} rounded-2xl shadow-2xl p-8 max-w-md w-full`}>
          <div className="flex justify-end mb-4">
            <QuizButton
              onClick={toggleTheme}
              variant="secondary"
              className="p-2"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </QuizButton>
          </div>

          <h1 className={`text-4xl font-bold mb-2 text-center ${textColor}`}>
            Quiz Game
          </h1>

          <QuizButton
            onClick={handleStartGame}
            className={`w-full ${primaryColor} ${primaryHover} py-4 px-6`}
          >
            Начать игру
          </QuizButton>
        </div>
      </div>
    );
  }

  if (gameStatus === 'finished') {
    const earned = serverFinalResult?.score?.earned ?? 0;
    const percentage = serverFinalResult?.score?.percentage ?? 0;

    const getEmoji = () => {
      if (percentage >= 80) return '🏆';
      if (percentage >= 60) return '😊';
      if (percentage >= 40) return '🤔';
      return '😢';
    };

    return (
      <div className={`min-h-screen bg-gradient-to-br ${bgGradient} flex items-center justify-center p-4`}>
        <div className={`${cardBg} p-8 rounded-2xl shadow-2xl text-center`}>
          <div className="text-6xl mb-4">{getEmoji()}</div>

          <h2 className={`text-3xl font-bold mb-4 ${textColor}`}>
            Игра завершена!
          </h2>

          <p className={`text-5xl font-bold ${
            theme === 'light' ? 'text-purple-600' : 'text-purple-400'
          } mb-2`}>
            {earned}
          </p>

          <p className={mutedText}>({percentage}%)</p>

          <QuizButton
            onClick={() => {
              gameStore.resetGame();
              setServerFinalResult(null);
            }}
            className={`w-full ${primaryColor} ${primaryHover} mt-4 py-3`}
          >
            Играть снова
          </QuizButton>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} p-4`}>
      <div className="max-w-2xl mx-auto">
        <QuizProgress
          current={gameStore.currentQuestionIndex}
          total={gameStore.questions.length}
          theme={theme}
        />

        <div className={`${cardBg} rounded-2xl shadow-2xl p-6`}>
          <h2 className={`text-2xl font-bold mb-6 ${textColor}`}>
            {currentQuestion.question}
          </h2>

          <div className="flex gap-4 mb-6 text-sm">
            <span className="px-3 py-1 bg-gray-100 rounded dark:bg-gray-700 dark:text-gray-200">
              Тип: {currentQuestion.type}
            </span>
            <span className="px-3 py-1 bg-yellow-100 rounded dark:bg-yellow-900 dark:text-yellow-200">
              Сложность: {currentQuestion.difficulty}
            </span>
            <span className="px-3 py-1 bg-green-100 rounded dark:bg-green-900 dark:text-green-200">
              Баллов: {currentQuestion.maxPoints}
            </span>
          </div>

          {currentQuestion.type === 'multiple-select' && (
            <MultipleSelectQuestion
              options={currentQuestion.options || []}
              selectedAnswers={selectedAnswers}
              onToggleAnswer={(index) => gameStore.toggleAnswer(index)}
              theme={theme}
            />
          )}

          {currentQuestion.type === 'essay' && (
            <EssayQuestion
              value={essayText}
              onChange={setEssayText}
              minLength={currentQuestion.minLength || 0}
              maxLength={currentQuestion.maxLength || 1000}
              theme={theme}
            />
          )}

          {(currentQuestion.type === 'multiple-select' && selectedAnswers.length > 0) ||
           (currentQuestion.type === 'essay' && essayText.trim().length >= (currentQuestion.minLength || 0)) ? (
            <div className="mt-6">
              <QuizButton
                onClick={handleClickNext}
                disabled={submitAnswer.isPending || submitSession.isPending}
                className={`w-full ${primaryColor} ${primaryHover} py-3`}
              >
                {gameStore.isLastQuestion ? 'Завершить' : 'Следующий вопрос'}
              </QuizButton>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
});

export default Task4;