export const numericGrade = (value: string | number | null | undefined) => {
  if (value === null || value === undefined || value === '') return null

  const grade = Number(value)
  return Number.isInteger(grade) && grade >= 2 && grade <= 5 ? grade : null
}

export const averageGrades = (grades: (number | null)[]) => {
  const validGrades = grades.filter((grade): grade is number => grade !== null)
  if (validGrades.length === 0) return null

  return validGrades.reduce((sum, grade) => sum + grade, 0) / validGrades.length
}

export const formatGpa = (gpa: number | null) =>
  gpa === null ? 'Н/Д' : gpa.toFixed(2)
