import { useEffect, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  addDays, addMonths, endOfMonth, endOfWeek, endOfYear, format, isSameDay, isSameMonth,
  startOfMonth, startOfWeek, startOfYear, subDays, subMonths, subWeeks, isBefore, isAfter,
} from "date-fns";
import { Check, ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

// 「일자조회」 달력 창: 기간 버튼 + 두 달력으로 시작일~종료일을 고른다. (결제내역조회 등에서 같이 사용)
type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  start: Date;
  end: Date;
  onApply: (start: Date, end: Date) => void;
};

const WEEK = ["일", "월", "화", "수", "목", "금", "토"];
const chip = "h-[30px] flex-1 rounded border border-[#e3e3e3] bg-white px-0 text-[13px] text-[#333] hover:bg-[#f5f5f5]";

function MonthGrid({
  month, onMonth, from, to, onPick, today,
}: {
  month: Date; onMonth: (d: Date) => void; from?: Date; to?: Date; onPick: (d: Date) => void; today: Date;
}) {
  const first = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const inRange = (d: Date) => !!from && !!to && !isBefore(d, from) && !isAfter(d, to);
  return (
    <div className="flex-1 overflow-hidden rounded-lg border border-[#e3e3e3]">
      <div className="bg-[#eef1f6] pb-1">
        <div className="flex items-center justify-between px-5 pt-3 text-[#555]">
          <button className="h-7 w-7 rounded hover:bg-white/70" onClick={() => onMonth(subMonths(month, 12))} aria-label="1년 전">«</button>
          <button className="h-7 w-7 rounded hover:bg-white/70" onClick={() => onMonth(subMonths(month, 1))} aria-label="이전 달"><ChevronLeft className="mx-auto h-4 w-4" /></button>
          <span className="min-w-[120px] text-center text-[14px] font-semibold text-[#223]">{format(month, "M월 yyyy")}</span>
          <button className="h-7 w-7 rounded hover:bg-white/70" onClick={() => onMonth(addMonths(month, 1))} aria-label="다음 달"><ChevronRight className="mx-auto h-4 w-4" /></button>
          <button className="h-7 w-7 rounded hover:bg-white/70" onClick={() => onMonth(addMonths(month, 12))} aria-label="1년 후">»</button>
        </div>
        <div className="mt-2 grid grid-cols-7 text-center text-[13px] text-[#555]">
          {WEEK.map((w) => <span key={w} className="py-2">{w}</span>)}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-[2px] px-1 py-2 text-center text-[14px]">
        {days.map((d) => {
          const edge = (!!from && isSameDay(d, from)) || (!!to && isSameDay(d, to));
          const other = !isSameMonth(d, month);
          return (
            <button
              key={d.toISOString()}
              onClick={() => onPick(d)}
              className={cn(
                "mx-auto h-[26px] w-[34px] rounded text-[13px]",
                other && "text-[#c9c9c9]",
                !other && !edge && "text-[#333]",
                inRange(d) && !edge && "bg-[#eaf2ff]",
                edge && "bg-[#3a3a3a] font-bold text-white",
                !edge && isSameDay(d, today) && "ring-1 ring-[#3a3a3a]/60",
              )}
              data-testid={`cal-day-${format(d, "yyyy-MM-dd")}`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <div className="flex justify-center pb-3">
        <button className="h-[30px] rounded border border-[#e3e3e3] bg-white px-6 text-[13px] hover:bg-[#f5f5f5]" onClick={() => onMonth(startOfMonth(today))}>오늘</button>
      </div>
    </div>
  );
}

export default function DateRangeDialog({ open, onOpenChange, start, end, onApply }: Props) {
  const today = new Date();
  const [from, setFrom] = useState<Date | undefined>(start);
  const [to, setTo] = useState<Date | undefined>(end);
  const [year, setYear] = useState(start.getFullYear());
  const [left, setLeft] = useState(startOfMonth(start));
  const [right, setRight] = useState(addMonths(startOfMonth(start), 1));

  // 창을 열 때마다 지금 적용된 기간으로 시작한다.
  useEffect(() => {
    if (open) {
      setFrom(start); setTo(end); setYear(start.getFullYear());
      setLeft(startOfMonth(start)); setRight(addMonths(startOfMonth(start), 1));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const range = (s: Date, e: Date) => {
    setFrom(s); setTo(e); setLeft(startOfMonth(s)); setRight(addMonths(startOfMonth(s), 1));
  };
  // 첫 클릭은 시작일, 두 번째 클릭은 종료일(앞 날짜를 누르면 자동으로 순서를 바꿈)
  const pick = (d: Date) => {
    if (!from || (from && to)) { setFrom(d); setTo(undefined); return; }
    if (isBefore(d, from)) { setTo(from); setFrom(d); } else setTo(d);
  };
  const y = (m: number, d: number) => new Date(year, m, d);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30" />
        <DialogPrimitive.Content
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[96vh] w-[700px] max-w-[96vw] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-lg bg-white shadow-xl focus:outline-none"
          aria-describedby={undefined}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <DialogPrimitive.Title className="text-[17px] font-bold text-[#222]">일자조회</DialogPrimitive.Title>
            <DialogPrimitive.Close className="rounded p-1 text-[#555] hover:bg-gray-100" aria-label="닫기"><X className="h-5 w-5" /></DialogPrimitive.Close>
          </div>

          <div className="space-y-2 px-3 py-3">
            <div className="flex items-center justify-center gap-3 rounded-lg border border-[#e3e3e3] py-3">
              <span className="text-[14px] text-[#666]">기준연도</span>
              <button className="h-[30px] w-[34px] rounded border border-[#e3e3e3]" onClick={() => setYear(year - 1)} aria-label="이전 해"><ChevronLeft className="mx-auto h-4 w-4" /></button>
              <span className="w-12 text-center text-[17px] font-bold">{year}</span>
              <button className="h-[30px] w-[34px] rounded border border-[#e3e3e3]" onClick={() => setYear(year + 1)} aria-label="다음 해"><ChevronRight className="mx-auto h-4 w-4" /></button>
              <span className="ml-2 text-[14px] text-[#666]" data-testid="text-selected-range">
                {from ? format(from, "yyyy.MM.dd.") : ""} ~ {to ? format(to, "yyyy.MM.dd.") : ""}
              </span>
            </div>

            <div className="flex gap-2">
              <button className={chip} onClick={() => range(today, today)}>오늘</button>
              <button className={chip} onClick={() => range(subDays(today, 1), subDays(today, 1))}>전일</button>
              <button className={chip} onClick={() => range(startOfWeek(today, { weekStartsOn: 1 }), endOfWeek(today, { weekStartsOn: 1 }))}>주간</button>
              <button className={chip} onClick={() => range(startOfWeek(subWeeks(today, 1), { weekStartsOn: 1 }), endOfWeek(subWeeks(today, 1), { weekStartsOn: 1 }))}>전주</button>
              <button className={chip} onClick={() => range(startOfMonth(today), endOfMonth(today))}>당월</button>
              <button className={chip} onClick={() => range(startOfMonth(subMonths(today, 1)), endOfMonth(subMonths(today, 1)))}>전월</button>
              <button className={chip} onClick={() => range(startOfYear(today), endOfYear(today))}>올해</button>
            </div>
            <div className="flex gap-2">
              <button className={chip} onClick={() => range(y(0, 1), y(5, 30))}>상반기</button>
              <button className={chip} onClick={() => range(y(6, 1), y(11, 31))}>하반기</button>
              <button className={chip} onClick={() => range(y(0, 1), y(2, 31))}>1/4분기</button>
              <button className={chip} onClick={() => range(y(3, 1), y(5, 30))}>2/4분기</button>
              <button className={chip} onClick={() => range(y(6, 1), y(8, 30))}>3/4분기</button>
              <button className={chip} onClick={() => range(y(9, 1), y(11, 31))}>4/4분기</button>
              <button className={chip} onClick={() => range(y(0, 1), today)}>오늘까지</button>
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 12 }, (_, i) => (
                <button key={i} className={chip} onClick={() => range(y(i, 1), endOfMonth(y(i, 1)))}>{i + 1}월</button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <MonthGrid month={left} onMonth={setLeft} from={from} to={to} onPick={pick} today={today} />
              <span className="text-[#888]">~</span>
              <MonthGrid month={right} onMonth={setRight} from={from} to={to} onPick={pick} today={today} />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t px-4 py-3">
            <button
              disabled={!from || !to}
              onClick={() => { if (from && to) { onApply(from, to); onOpenChange(false); } }}
              className="flex h-[38px] w-[130px] items-center justify-center gap-1 rounded bg-[#3a3a3a] text-[14px] font-semibold text-white hover:bg-[#222222] disabled:bg-[#b8bcc4]"
              data-testid="button-calendar-apply"
            >
              <Check className="h-4 w-4" /> 적용
            </button>
            <button
              onClick={() => onOpenChange(false)}
              className="flex h-[38px] w-[130px] items-center justify-center gap-1 rounded border border-[#ddd] bg-white text-[14px] font-semibold hover:bg-[#f5f5f5]"
              data-testid="button-calendar-cancel"
            >
              <X className="h-4 w-4" /> 취소
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
