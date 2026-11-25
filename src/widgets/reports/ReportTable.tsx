import React, { type FC } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import ResponsiveModal from '@/components/ui/responsive-modal'
import { Button } from '@/components/ui/button'
import { type ReportCard } from '@/shared/types'
import ReportDetails from '@/widgets/reports/ReportDetails'
import { averageGrades, formatGpa, numericGrade } from '@/lib/gpa'

const ReportTable: FC<{ reportCard?: ReportCard[number] }> = ({
  reportCard,
}) => {
  if (!reportCard) return <></>

  const periodGpas = [
    'firstPeriod',
    'secondPeriod',
    'thirdPeriod',
    'fourthPeriod',
    'yearMark',
  ] as const
  const gpas = periodGpas.map((period) =>
    averageGrades(
      reportCard.reportCard.map((report) => numericGrade(report[period]?.ru)),
    ),
  )

  return (
    <div>
      <Table className="mt-5 overflow-x-auto border-[1px] sm:border-0">
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[150px]">Предмет</TableHead>
            <TableHead className="min-w-[75px]">I</TableHead>
            <TableHead className="min-w-[75px]">II </TableHead>
            <TableHead className="min-w-[75px]">III</TableHead>
            <TableHead className="min-w-[75px]">IV</TableHead>
            <TableHead className="min-w-[75px]">Год</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {reportCard?.reportCard.map((report) => (
            <ResponsiveModal
              trigger={
                <TableRow key={`report-${report.subject.id}`}>
                  <TableCell>
                    <span className="hover:underline">
                      {report.subject.name.ru}
                    </span>
                  </TableCell>
                  <TableCell>
                    <FormattedMark mark={report.firstPeriod?.ru} />
                  </TableCell>
                  <TableCell>
                    <FormattedMark mark={report.secondPeriod?.ru} />
                  </TableCell>
                  <TableCell>
                    <FormattedMark mark={report.thirdPeriod?.ru} />
                  </TableCell>
                  <TableCell>
                    <FormattedMark mark={report.fourthPeriod?.ru} />
                  </TableCell>
                  <TableCell>
                    <FormattedMark mark={report.yearMark?.ru} />
                  </TableCell>
                </TableRow>
              }
              title={
                <span className="scroll-m-20 text-3xl font-extrabold tracking-tight lg:text-4xl">
                  {report.subject.name.ru}
                </span>
              }
              description={<span>{reportCard?.schoolYear.name.ru}</span>}
              close={<Button variant="outline">Закрыть</Button>}
              key={`report-modal-${report.subject.id}`}
            >
              <ReportDetails report={report} />
            </ResponsiveModal>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell className="font-semibold">GPA</TableCell>
            {gpas.map((gpa, index) => (
              <TableCell key={periodGpas[index]}>
                <span className="text-[16px] font-bold tabular-nums">
                  {formatGpa(gpa)}
                </span>
              </TableCell>
            ))}
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}

export const FormattedMark = ({ mark }: { mark?: string }) => {
  if (!mark) return <span className="text-muted-foreground">-</span>

  const formattedMark = Number(mark)

  if (isNaN(formattedMark)) return <span>{mark.toUpperCase()}</span>

  let textColor = 'text-red-500'
  if (formattedMark === 4) textColor = 'text-yellow-500'
  else if (formattedMark === 5) textColor = 'text-green-500'

  return (
    <span className={`text-[16px] font-extrabold ${textColor}`}>
      {formattedMark}
    </span>
  )
}

export default React.memo(ReportTable)
