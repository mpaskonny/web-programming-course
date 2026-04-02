export class ScoringService {
  /**
   * Подсчёт баллов для multiple-select вопроса
   * @param correctAnswers - правильные ответы (например, ['A', 'C', 'D'])
   * @param studentAnswers - ответы студента (например, ['A', 'B', 'C'])
   * @returns количество баллов (минимум 0)
   */
  scoreMultipleSelect(correctAnswers: string[], studentAnswers: string[]): number {
    let score = 0;

    for (const answer of studentAnswers) {
      if (correctAnswers.includes(answer)) {
        score += 1;      // правильный ответ
      } else {
        score -= 0.5;    // неправильный ответ
      }
    }

    return Math.max(0, score);
  }

  /**
   * Подсчёт баллов для essay вопроса (по рубрике)
   * @param grades - оценки по критериям [{ criterion: "Clarity", points: 3 }, ...]
   * @param rubric - рубрика [{ name: "Clarity", maxPoints: 3 }, ...]
   * @returns суммарное количество баллов
   */
  scoreEssay(
    grades: { criterion: string; points: number }[],
    rubric: { name: string; maxPoints: number }[]
  ): number {
    let total = 0;

    for (const grade of grades) {
      const criterion = rubric.find(r => r.name === grade.criterion);
      if (criterion) {
        total += Math.min(grade.points, criterion.maxPoints);
      }
    }

    return total;
  }

  /**
   * Нормализованный подсчёт для multiple-select
   * @param maxPoints - максимальное количество баллов за вопрос
   */
  scoreMultipleSelectNormalized(
    correctAnswers: string[],
    studentAnswers: string[],
    maxPoints: number
  ): number {
    const rawScore = this.scoreMultipleSelect(correctAnswers, studentAnswers);
    const maxRawScore = correctAnswers.length;
    const normalized = (rawScore / maxRawScore) * maxPoints;
    return Math.max(0, Math.min(maxPoints, normalized));
  }
}

// Экспорт singleton
export const scoringService = new ScoringService();