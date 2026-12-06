import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ChevronLeft, ChevronRight, CalendarIcon } from "lucide-react";
import DateRangeDialog from "@/components/DateRangeDialog";

interface PaymentRecord {
  no: number;
  orderNo: string;
  paymentDate: string;
  tradeName: string;
  paymentAmount: number;
  paymentMethod: string;
  cardCompany: string;
  status: "정상" | "결제오류";
  statusDetail?: string;
}

const mockData: PaymentRecord[] = [
  { no: 6, orderNo: "0402C8255749", paymentDate: "2026-04-04 09:52", tradeName: "OOO_새봄약국", paymentAmount: 1465178, paymentMethod: "일반카드", cardCompany: "비씨카드", status: "정상" },
  { no: 5, orderNo: "0402C8254303", paymentDate: "2026-04-03 09:07", tradeName: "OOO_새봄약국", paymentAmount: 7000000, paymentMethod: "일반카드", cardCompany: "비씨카드", status: "정상" },
  { no: 4, orderNo: "", paymentDate: "2026-04-02 20:00", tradeName: "OOO_새봄약국", paymentAmount: 15265660, paymentMethod: "일반카드", cardCompany: "", status: "결제오류", statusDetail: "한도소진" },
  { no: 3, orderNo: "", paymentDate: "2026-04-02 14:25", tradeName: "OOO_새봄약국", paymentAmount: 70450823, paymentMethod: "일반카드", cardCompany: "", status: "결제오류", statusDetail: "전화문의요망" },
  { no: 2, orderNo: "", paymentDate: "2026-04-01 14:15", tradeName: "OOO_새봄약국", paymentAmount: 4750000, paymentMethod: "일반카드", cardCompany: "", status: "결제오류", statusDetail: "카드번호 오류" },
  { no: 1, orderNo: "", paymentDate: "2026-04-01 13:20", tradeName: "OOO_새봄약국", paymentAmount: 3000000, paymentMethod: "일반카드", cardCompany: "", status: "결제오류", statusDetail: "유효기간 오류" },
];

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const shift = (iso: string, days: number) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + days);
  return fmt(d);
};
const diffDays = (a: string, b: string) =>
  Math.round((new Date(b + "T00:00:00").getTime() - new Date(a + "T00:00:00").getTime()) / 86400000);

export default function DepositHistoryPage() {
  const today = new Date();
  // 처음에는 이번 달 1일부터 오늘까지 보여 준다.
  const [startDate, setStartDate] = useState(fmt(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [endDate, setEndDate] = useState(fmt(today));
  const [periodSelect, setPeriodSelect] = useState("오늘");
  const [calOpen, setCalOpen] = useState(false);
  const [applied, setApplied] = useState({ s: startDate, e: endDate });

  const apply = (s: string, e: string) => setApplied({ s, e });

  const handlePeriodChange = (value: string) => {
    setPeriodSelect(value);
    const t = new Date();
    let s = fmt(t);
    if (value === "1주일") s = shift(fmt(t), -7);
    if (value === "1개월") { const d = new Date(t); d.setMonth(t.getMonth() - 1); s = fmt(d); }
    if (value === "3개월") { const d = new Date(t); d.setMonth(t.getMonth() - 3); s = fmt(d); }
    setStartDate(s);
    setEndDate(fmt(t));
    apply(s, fmt(t));
  };

  // 화살표: 지금 보는 기간 길이만큼 앞/뒤로 옮긴다.
  const move = (dir: -1 | 1) => {
    const len = diffDays(startDate, endDate) + 1;
    const s = shift(startDate, dir * len);
    const e = shift(endDate, dir * len);
    setStartDate(s);
    setEndDate(e);
    apply(s, e);
  };

  const data = mockData.filter((r) => {
    const d = r.paymentDate.slice(0, 10);
    return d >= applied.s && d <= applied.e;
  });


  return (
    <div className="wos-page flex h-full flex-col overflow-y-auto bg-[#f3f3f3] p-[10px]">
      <div className="rounded-lg bg-white p-[10px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="mb-[10px] flex items-baseline gap-3 border-b border-[#eee] pb-1">
          <h1 className="text-[21px] font-semibold text-[#222]" data-testid="text-page-title">결제내역 조회</h1>
          <span className="text-[13px] text-[#999]">결제내역을 조회할 수 있습니다.</span>
        </div>

        <div className="mb-[10px] flex flex-wrap items-center gap-3 rounded border border-[#e9e9e9] bg-[#f9fafb] px-[11px] py-[7.7px]">
          <span className="text-[14px] font-medium text-[#666]">조회기간</span>
          <div className="flex h-[30px] items-center rounded border border-[#d9dde3] bg-white">
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => move(-1)} aria-label="이전 기간" data-testid="button-date-prev">
              <ChevronLeft className="mx-auto h-4 w-4" />
            </button>
            <button className="flex h-[28px] min-w-[203px] items-center justify-between gap-2 px-[10px] text-[13px] font-semibold text-[#222] hover:bg-[#fafafa]" onClick={() => setCalOpen(true)} data-testid="button-open-calendar">
              <span>{startDate.replace(/-/g, ".")}. ~ {endDate.replace(/-/g, ".")}.</span>
              <CalendarIcon className="h-4 w-4 text-[#888]" />
            </button>
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => move(1)} aria-label="다음 기간" data-testid="button-date-next">
              <ChevronRight className="mx-auto h-4 w-4" />
            </button>
          </div>
          <span className="mx-1 h-5 w-px bg-[#ddd]" />
          <span className="text-[14px] font-medium text-[#666]">기간선택</span>
          <Select value={periodSelect} onValueChange={handlePeriodChange}>
            <SelectTrigger className="h-[32px] w-[130px] bg-white text-[14px] text-[#333]" data-testid="select-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="오늘">오늘</SelectItem>
              <SelectItem value="1주일">1주일</SelectItem>
              <SelectItem value="1개월">1개월</SelectItem>
              <SelectItem value="3개월">3개월</SelectItem>
            </SelectContent>
          </Select>
          <Button className="h-[27px] min-h-0 w-[44px] rounded bg-[#d90000] px-0 text-[13px] font-medium hover:bg-[#b80000]" onClick={() => apply(startDate, endDate)} data-testid="button-search">
            검색
          </Button>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#eee]">
          <Table>
            <TableHeader>
              <TableRow className="bg-[#f7f7f7] hover:bg-[#f7f7f7]">
                {["번호", "주문번호", "결제일자", "거래명", "결제금액", "결제수단", "결제사명", "결제상태"].map((h) => (
                  <TableHead key={h} className="h-[35px] text-center text-[14px] font-bold text-[#222]">{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.no} className="h-[40px] hover:bg-[#fafafa]" data-testid={`row-payment-${row.no}`}>
                  <TableCell className="text-center text-[14px] text-[#555]">{row.no}</TableCell>
                  <TableCell className="text-center text-[14px]">{row.orderNo || "-"}</TableCell>
                  <TableCell className="whitespace-nowrap text-center text-[14px]">{row.paymentDate}</TableCell>
                  <TableCell className="text-center text-[14px]">{row.tradeName}</TableCell>
                  <TableCell className="text-right text-[14px] font-semibold">{row.paymentAmount.toLocaleString()}</TableCell>
                  <TableCell className="text-center text-[14px]">{row.paymentMethod}</TableCell>
                  <TableCell className="text-center text-[14px]">{row.cardCompany || "-"}</TableCell>
                  <TableCell className="text-center text-[14px]">
                    {row.status === "정상" ? (
                      <span className="font-medium text-blue-600" data-testid={`status-${row.no}`}>정상</span>
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="font-medium text-[#d90000]" data-testid={`status-${row.no}`}>결제오류</span>
                        {row.statusDetail && <span className="text-[12px] text-[#d90000]/80">({row.statusDetail})</span>}
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {data.length === 0 && (
                <TableRow className="h-[57px] bg-[#f9fafb] hover:bg-[#f9fafb]">
                  <TableCell colSpan={8} className="text-center text-[14px] italic text-[#888]" data-testid="text-empty">
                    결제 내역이 없습니다.
                    <button className="ml-3 not-italic text-[#d90000] underline" onClick={() => handlePeriodChange("3개월")}>최근 3개월 보기</button>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <DateRangeDialog
          open={calOpen}
          onOpenChange={setCalOpen}
          start={new Date(startDate + "T00:00:00")}
          end={new Date(endDate + "T00:00:00")}
          onApply={(sd, ed) => { const a = fmt(sd), b = fmt(ed); setStartDate(a); setEndDate(b); apply(a, b); }}
        />

        <div className="flex items-center justify-center gap-1 py-[14px]">
          <Button variant="outline" size="icon" className="h-[36px] w-[40px]" disabled aria-label="이전 쪽" data-testid="button-prev-page">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-[36px] w-[40px]" disabled aria-label="다음 쪽" data-testid="button-next-page">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
