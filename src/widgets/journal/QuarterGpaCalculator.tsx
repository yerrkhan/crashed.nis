import { useState, type FC } from 'react'
import { Button } from '@/components/ui/button'
import { averageGrades, formatGpa, numericGrade } from '@/lib/gpa'
import { type Journal } from '@/shared/types'

type Quarter = Journal[number]

const NUMERALS = ['I', 'II', 'III', 'IV']

const QuarterGpaCalculator: FC<{ journal: Quarter }> = ({ journal }) => {
  const [editing, setEditing] = useState(false)
  const [changes, setChanges] = useState<Record<string, number | null>>({})
  const subjects = journal.subjects
  const actualGrades = subjects.map((subject) => numericGrade(subject.mark))
  const actualGpa = averageGrades(actualGrades)
  const grades = subjects.map((subject, index) =>
    Object.hasOwn(changes, subject.id)
      ? changes[subject.id] ?? null
      : actualGrades[index] ?? null,
  )
  const gpa = averageGrades(grades)
  const counted = grades.filter((grade) => grade !== null).length
  const changed = Object.keys(changes).length > 0

  return (
    <section
      className="my-5 rounded-xl border bg-card p-4 shadow-sm"
      aria-label="Калькулятор GPA"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            GPA за {NUMERALS[journal.number - 1]} четверть
          </h2>
          <p className="text-sm text-muted-foreground">
            Средняя оценка по предметам · {counted} из {subjects.length}
          </p>
        </div>
        <output className="text-2xl font-bold tabular-nums" aria-live="polite">
          {formatGpa(gpa)}
        </output>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {subjects.length > 0 && (
          <Button
            type="button"
            variant={editing ? 'outline' : 'secondary'}
            size="sm"
            aria-expanded={editing}
            onClick={() => setEditing((current) => !current)}
          >
            {editing ? 'Скрыть калькулятор' : 'Рассчитать GPA'}
          </Button>
        )}
        {changed && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setChanges({})}
          >
            Сбросить
          </Button>
        )}
      </div>

      {editing && (
        <div className="mt-4 border-t pt-3">
          <p className="mb-3 text-sm text-muted-foreground">
            Выберите предполагаемые оценки. Пустые предметы не входят в среднее.
            Изменения сохраняются только здесь.
          </p>
          <div className="space-y-2">
            {subjects.map((subject, index) => (
              <label
                key={subject.id}
                className="flex items-center justify-between gap-3 rounded-md bg-muted/40 px-3 py-2"
              >
                <span className="min-w-0 text-sm">{subject.name.ru}</span>
                <select
                  className="h-9 w-20 shrink-0 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={`Оценка по предмету ${subject.name.ru}`}
                  value={grades[index] ?? ''}
                  onChange={(event) =>
                    setChanges((current) => ({
                      ...current,
                      [subject.id]:
                        event.target.value === ''
                          ? null
                          : Number(event.target.value),
                    }))
                  }
                >
                  <option value="">—</option>
                  {[2, 3, 4, 5].map((grade) => (
                    <option value={grade} key={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {changed && (
            <p className="mt-3 text-sm text-muted-foreground">
              По выставленным оценкам: {formatGpa(actualGpa)}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

export default QuarterGpaCalculator
