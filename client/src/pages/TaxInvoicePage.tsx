import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { format, startOfMonth, differenceInDays, addDays } from "date-fns";
import DateRangeDialog from "@/components/DateRangeDialog";

interface TaxInvoice {
  no: number;
  issueDate: string;
  issueNo: string;
  product: string;
  supplyAmount: number;
  vat: number;
  totalAmount: number;
  status: string;
}

// 예시 자료입니다. (실제 세금계산서가 아님)
const mockInvoices: TaxInvoice[] = [
  { no: 2, issueDate: "2026-01-31", issueNo: "BI2602-0006892", product: "수금할인", supplyAmount: -422150, vat: -42215, totalAmount: -464365, status: "발행" },
  { no: 1, issueDate: "2026-01-31", issueNo: "BI2602-0006454", product: "전문-로세릴네일라카125mg(일반) 5ML 갈더마 외 524", supplyAmount: 88693150, vat: 8869315, totalAmount: 97562465, status: "발행" },
];

const HEADERS = ["순번", "발행일자", "발행번호", "품목", "공급가액", "부가세", "합계금액", "비고", "내역"];
const ymd = (d: Date) => format(d, "yyyy-MM-dd");

export default function TaxInvoicePage() {
  const today = new Date();
  // 처음에는 이번 달 1일부터 오늘까지 보여 준다.
  const [startDate, setStartDate] = useState<Date>(startOfMonth(today));
  const [endDate, setEndDate] = useState<Date>(today);
  const [applied, setApplied] = useState({ s: ymd(startOfMonth(today)), e: ymd(today) });
  const [calOpen, setCalOpen] = useState(false);
  const [detail, setDetail] = useState<TaxInvoice | null>(null);

  const apply = (s: Date, e: Date) => setApplied({ s: ymd(s), e: ymd(e) });

  // 화살표: 지금 보는 기간 길이만큼 앞/뒤로 옮긴다.
  const move = (dir: -1 | 1) => {
    const len = differenceInDays(endDate, startDate) + 1;
    const s = addDays(startDate, dir * len);
    const e = addDays(endDate, dir * len);
    setStartDate(s);
    setEndDate(e);
    apply(s, e);
  };

  const data = mockInvoices.filter((r) => r.issueDate >= applied.s && r.issueDate <= applied.e);
  const money = (n: number) => n.toLocaleString();

  return (
    <div className="wos-page flex h-full flex-col overflow-y-auto bg-[#f3f3f3] p-[10px]">
      <div className="rounded-lg bg-white p-[10px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="mb-[10px] flex items-baseline gap-3 border-b border-[#eee] pb-1">
          <h1 className="text-[21px] font-semibold text-[#222]" data-testid="text-page-title">세금계산서조회</h1>
          <span className="text-[13px] text-[#999]">발행된 세금계산서를 조회할 수 있습니다.</span>
        </div>

        <div className="mb-[10px] flex flex-wrap items-center gap-3 rounded border border-[#e9e9e9] bg-[#f9fafb] px-[11px] py-[7.7px]">
          <span className="text-[14px] font-medium text-[#666]">조회기간</span>
          <div className="flex h-[30px] items-center rounded border border-[#d9dde3] bg-white">
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => move(-1)} aria-label="이전 기간" data-testid="button-date-prev">
              <ChevronLeft className="mx-auto h-4 w-4" />
            </button>
            <button className="flex h-[28px] min-w-[203px] items-center justify-between gap-2 px-[10px] text-[13px] font-semibold text-[#222] hover:bg-[#fafafa]" onClick={() => setCalOpen(true)} data-testid="button-open-calendar">
              <span>{format(startDate, "yyyy.MM.dd.")} ~ {format(endDate, "yyyy.MM.dd.")}</span>
              <CalendarIcon className="h-4 w-4 text-[#888]" />
            </button>
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => move(1)} aria-label="다음 기간" data-testid="button-date-next">
              <ChevronRight className="mx-auto h-4 w-4" />
            </button>
          </div>
          <Button className="h-[27px] min-h-0 w-[44px] rounded bg-[#d90000] px-0 text-[13px] font-medium hover:bg-[#b80000]" onClick={() => apply(startDate, endDate)} data-testid="button-search">
            검색
          </Button>
        </div>

        <div className="overflow-hidden border-b border-[#ddd]">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#f7f7f7] hover:bg-[#f7f7f7]">
                {HEADERS.map((h) => (
                  <TableHead key={h} className="h-[35px] text-center text-[14px] font-bold text-[#222]">{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((inv) => {
                const neg = inv.totalAmount < 0;
                return (
                  <TableRow key={inv.no} className="h-[40px] hover:bg-[#fafafa]" data-testid={`row-invoice-${inv.no}`}>
                    <TableCell className="text-center text-[14px]">{inv.no}</TableCell>
                    <TableCell className="whitespace-nowrap text-center text-[14px]">{inv.issueDate}</TableCell>
                    <TableCell className="text-center text-[14px]">{inv.issueNo}</TableCell>
                    <TableCell className="text-center text-[14px]">{inv.product}</TableCell>
                    <TableCell className={`text-right text-[14px] ${neg ? "text-[#d90000]" : ""}`}>{money(inv.supplyAmount)}</TableCell>
                    <TableCell className={`text-right text-[14px] ${neg ? "text-[#d90000]" : ""}`}>{money(inv.vat)}</TableCell>
                    <TableCell className={`text-right text-[14px] font-semibold ${neg ? "text-[#d90000]" : ""}`}>{money(inv.totalAmount)}</TableCell>
                    <TableCell className="text-center text-[14px]">{inv.status}</TableCell>
                    <TableCell className="text-center">
                      <Button size="sm" variant="outline" className="h-[30px] px-3 text-[13px]" onClick={() => setDetail(inv)} data-testid={`button-detail-${inv.no}`}>
                        보기
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
              {data.length === 0 && (
                <TableRow className="h-[57px] bg-[#f9fafb] hover:bg-[#f9fafb]">
                  <TableCell colSpan={9} className="text-center text-[14px] italic text-[#888]" data-testid="text-empty">
                    세금계산서 발행 내역이 없습니다.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-center gap-1 py-[18px]">
          <Button variant="outline" size="icon" className="h-[36px] w-[40px]" disabled aria-label="이전 쪽" data-testid="button-prev-page">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-[36px] w-[40px]" disabled aria-label="다음 쪽" data-testid="button-next-page">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <DateRangeDialog
        open={calOpen}
        onOpenChange={setCalOpen}
        start={startDate}
        end={endDate}
        onApply={(s, e) => { setStartDate(s); setEndDate(e); apply(s, e); }}
      />

      <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null); }}>
        <DialogContent className="max-w-[440px]">
          <DialogHeader>
            <DialogTitle>세금계산서 내역</DialogTitle>
          </DialogHeader>
          {detail && (
            <dl className="space-y-2 text-[15px]">
              <div className="flex justify-between"><dt className="text-[#666]">발행번호</dt><dd>{detail.issueNo}</dd></div>
              <div className="flex justify-between"><dt className="text-[#666]">발행일자</dt><dd>{detail.issueDate}</dd></div>
              <div className="flex justify-between gap-4"><dt className="shrink-0 text-[#666]">품목</dt><dd className="text-right">{detail.product}</dd></div>
              <div className="flex justify-between"><dt className="text-[#666]">공급가액</dt><dd>{money(detail.supplyAmount)}원</dd></div>
              <div className="flex justify-between"><dt className="text-[#666]">부가세</dt><dd>{money(detail.vat)}원</dd></div>
              <div className="flex justify-between"><dt className="text-[#666]">합계금액</dt><dd className="font-semibold">{money(detail.totalAmount)}원</dd></div>
            </dl>
          )}
          <DialogFooter>
            <Button className="bg-[#d90000] hover:bg-[#b80000]" onClick={() => setDetail(null)}>닫기</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
