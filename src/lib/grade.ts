export const gradeFromPercent = (score: number): 2 | 3 | 4 | 5 =>
  score < 40 ? 2 : score < 64.45 ? 3 : score < 84.45 ? 4 : 5

export const gradeColor = (score: number): string => {
  const grade = gradeFromPercent(score)
  return grade < 4 ? '#ff3a27' : grade === 4 ? '#fca40c' : '#1bd90d'
}
