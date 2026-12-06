import { useState, useCallback } from "react";
import { format, startOfMonth, endOfMonth, subMonths, subYears, differenceInDays, subDays, subWeeks, startOfWeek, endOfWeek } from "date-fns";
import { ko } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import DateRangeDialog from "@/components/DateRangeDialog";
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
import { Download, Printer, Calendar as CalendarIcon, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";

interface OrderItem {
  orderDate: string;
  productName: string;
  warehouse: string;
  orderQty: number;
  releaseQty: number;
  unitPrice: number;
  amount: number;
  expectedDate: string;
  batch: string;
  status: string;
  cancel: string;
}

interface OrderGroup {
  orderTime: string;
  orderNumber: string;
  subtotal: number;
  items: OrderItem[];
}

const mockOrderGroups: OrderGroup[] = [
  {
    orderTime: "2026-02-06 10:18:06",
    orderNumber: "DA2602-0219963",
    subtotal: 1145400,
    items: [
      { orderDate: "2026-02-06", productName: "네비레트엠정2.5mg 300T 광동제약(메나리니)", warehouse: "동원약품", orderQty: 1, releaseQty: 1, unitPrice: 39600, amount: 39600, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "리트모놈SR서방캡셀225mg 50C 한국애보트", warehouse: "동원약품", orderQty: 5, releaseQty: 5, unitPrice: 20600, amount: 103000, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "리바로젯정2/10mg 100T 종외제약", warehouse: "동원약품", orderQty: 4, releaseQty: 4, unitPrice: 130700, amount: 522800, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "레보발사정2.5/80mg 30T 안국뉴팜", warehouse: "동원약품", orderQty: 20, releaseQty: 20, unitPrice: 24000, amount: 480000, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
    ],
  },
  {
    orderTime: "2026-02-06 10:49:53",
    orderNumber: "DA2602-0222235",
    subtotal: 783320,
    items: [
      { orderDate: "2026-02-06", productName: "뉴히알드롭점안액0.15% 6ML 태준", warehouse: "동원약품", orderQty: 10, releaseQty: 10, unitPrice: 3203, amount: 32030, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "코숨점안액 5ML 한국산텐", warehouse: "동원약품", orderQty: 10, releaseQty: 10, unitPrice: 10955, amount: 109550, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "타프콤점안액 2.5ML 한국산텐", warehouse: "동원약품", orderQty: 10, releaseQty: 10, unitPrice: 19626, amount: 196260, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "리퀴시아정5mg(병) 60T 종근당", warehouse: "동원약품", orderQty: 10, releaseQty: 10, unitPrice: 34020, amount: 340200, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
      { orderDate: "", productName: "알렌맥스플러스디정 4T 한미", warehouse: "동원약품", orderQty: 5, releaseQty: 5, unitPrice: 21056, amount: 105280, expectedDate: "2026-02-06", batch: "01", status: "출고확정", cancel: "-" },
    ],
  },
];

export default function OnlineOrdersPage() {
  const [activeTab, setActiveTab] = useState<"list" | "cancel">("list");
  const [activePeriod, setActivePeriod] = useState("전월");
  const today = new Date();
  const [startDate, setStartDate] = useState<Date>(subYears(today, 1));
  const [endDate, setEndDate] = useState<Date>(today);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [tempStartDate, setTempStartDate] = useState<Date | undefined>(startOfMonth(subMonths(today, 1)));
  const [tempEndDate, setTempEndDate] = useState<Date | undefined>(endOfMonth(subMonths(today, 1)));
  const [calStartMonth, setCalStartMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  const [calEndMonth, setCalEndMonth] = useState<Date>(new Date(today.getFullYear(), today.getMonth() - 1, 1));
  const [selectedQuickOption, setSelectedQuickOption] = useState<string>("지난달");

  const quickOptions = [
    { id: "today", label: "오늘" },
    { id: "yesterday", label: "어제" },
    { id: "thisWeek", label: "이번주" },
    { id: "lastWeek", label: "지난주" },
    { id: "last7Include", label: "최근 7일(오늘 포함)" },
    { id: "last7Exclude", label: "최근 7일(오늘 제외)" },
    { id: "thisMonth", label: "이번달" },
    { id: "lastMonth", label: "지난달" },
    { id: "last30Include", label: "최근 30일 (오늘 포함)" },
    { id: "last30Exclude", label: "최근 30일 (오늘 제외)" },
  ];

  const applyQuickOption = (optionId: string) => {
    setSelectedQuickOption(quickOptions.find(o => o.id === optionId)?.label || "");
    const now = new Date();
    switch (optionId) {
      case "today": setTempStartDate(now); setTempEndDate(now); break;
      case "yesterday": setTempStartDate(subDays(now, 1)); setTempEndDate(subDays(now, 1)); break;
      case "thisWeek": setTempStartDate(startOfWeek(now, { weekStartsOn: 0 })); setTempEndDate(endOfWeek(now, { weekStartsOn: 0 })); break;
      case "lastWeek": setTempStartDate(startOfWeek(subWeeks(now, 1), { weekStartsOn: 0 })); setTempEndDate(endOfWeek(subWeeks(now, 1), { weekStartsOn: 0 })); break;
      case "last7Include": setTempStartDate(subDays(now, 6)); setTempEndDate(now); break;
      case "last7Exclude": setTempStartDate(subDays(now, 7)); setTempEndDate(subDays(now, 1)); break;
      case "thisMonth": setTempStartDate(startOfMonth(now)); setTempEndDate(endOfMonth(now)); break;
      case "lastMonth": setTempStartDate(startOfMonth(subMonths(now, 1))); setTempEndDate(endOfMonth(subMonths(now, 1))); break;
      case "last30Include": setTempStartDate(subDays(now, 29)); setTempEndDate(now); break;
      case "last30Exclude": setTempStartDate(subDays(now, 30)); setTempEndDate(subDays(now, 1)); break;
    }
  };

  const handleOpenCalendar = () => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
    setCalStartMonth(new Date(startDate.getFullYear(), startDate.getMonth(), 1));
    setCalEndMonth(new Date(endDate.getFullYear(), endDate.getMonth(), 1));
    setIsCalendarOpen(true);
  };

  const handleConfirmDates = () => {
    if (tempStartDate) setStartDate(tempStartDate);
    if (tempEndDate) setEndDate(tempEndDate);
    setIsCalendarOpen(false);
  };

  const handleCancelDates = () => {
    setIsCalendarOpen(false);
  };

  const navigateDates = (direction: "prev" | "next") => {
    const days = differenceInDays(endDate, startDate);
    if (direction === "prev") {
      setStartDate(subDays(startDate, days + 1));
      setEndDate(subDays(endDate, days + 1));
    } else {
      setStartDate(new Date(startDate.getTime() + (days + 1) * 86400000));
      setEndDate(new Date(endDate.getTime() + (days + 1) * 86400000));
    }
  };

  const getDayCount = () => {
    if (tempStartDate && tempEndDate) return differenceInDays(tempEndDate, tempStartDate) + 1;
    return 0;
  };

  const handlePeriodClick = useCallback((label: string) => {
    setActivePeriod(label);
    const now = new Date();
    let start: Date;
    let end: Date = now;
    switch (label) {
      case "당월": start = startOfMonth(now); end = endOfMonth(now); break;
      case "전월": start = startOfMonth(subMonths(now, 1)); end = endOfMonth(subMonths(now, 1)); break;
      case "3개월": start = startOfMonth(subMonths(now, 2)); end = endOfMonth(now); break;
      case "6개월": start = startOfMonth(subMonths(now, 5)); end = endOfMonth(now); break;
      case "1년": start = startOfMonth(subYears(now, 1)); end = endOfMonth(now); break;
      case "2년": start = startOfMonth(subYears(now, 2)); end = endOfMonth(now); break;
      case "3년": start = startOfMonth(subYears(now, 3)); end = endOfMonth(now); break;
      default: start = startOfMonth(now); end = endOfMonth(now);
    }
    setStartDate(start);
    setEndDate(end);
  }, []);

  return (
    <div className="wos-page h-full overflow-auto bg-white">
      <div className="p-[10px]">
        <div className="mb-[10px] flex items-baseline gap-3 border-b border-[#eee] pb-1">
          <h1 className="text-[21px] font-semibold text-[#222]" data-testid="text-page-title">온라인 주문내역</h1>
          <span className="text-[13px] text-[#999]">최근 12개월 이내 고객님께서 온라인을 통해 주문하신 내역을 확인하실 수 있습니다.</span>
        </div>

        <div className="mb-[10px] flex flex-wrap items-center gap-3 rounded border border-[#e9e9e9] bg-[#f9fafb] px-[11px] py-[7.7px]">
          <span className="text-[14px] font-medium text-[#666]">조회기간</span>
          <div className="flex h-[30px] items-center rounded border border-[#d9dde3] bg-white">
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => navigateDates("prev")} aria-label="이전 기간" data-testid="button-date-prev">
              <ChevronLeft className="mx-auto h-4 w-4" />
            </button>
            <button className="flex h-[28px] min-w-[203px] items-center justify-between gap-2 px-[10px] text-[13px] font-semibold text-[#222] hover:bg-[#fafafa]" onClick={handleOpenCalendar} data-testid="button-open-calendar">
              <span>{format(startDate, "yyyy.MM.dd.")} ~ {format(endDate, "yyyy.MM.dd.")}</span>
              <CalendarIcon className="h-4 w-4 text-[#888]" />
            </button>
            <button className="h-[28px] w-[32px] text-[#64748b] hover:bg-[#f5f5f5]" onClick={() => navigateDates("next")} aria-label="다음 기간" data-testid="button-date-next">
              <ChevronRight className="mx-auto h-4 w-4" />
            </button>
          </div>
          <span className="mx-1 h-5 w-px bg-[#ddd]" />
          <span className="text-[14px] font-medium text-[#666]">주문상태</span>
          <Select defaultValue="all">
            <SelectTrigger className="h-[32px] w-[130px] bg-white text-[14px] text-[#333]" data-testid="select-order-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              <SelectItem value="wait">승인대기</SelectItem>
              <SelectItem value="ing">승인중</SelectItem>
              <SelectItem value="done">승인완료</SelectItem>
              <SelectItem value="partial">승인완료(부분승인)</SelectItem>
              <SelectItem value="cancel">주문취소</SelectItem>
              <SelectItem value="approveCancel">승인취소</SelectItem>
            </SelectContent>
          </Select>
          <Button className="h-[27px] min-h-0 w-[44px] rounded bg-[#d90000] px-0 text-[13px] font-medium hover:bg-[#b80000]" data-testid="button-search">
            검색
          </Button>
        </div>

        <p className="mb-[10px] flex items-center gap-2 text-[14px] text-[#444]" data-testid="text-cancel-notice">
          <AlertTriangle className="h-[18px] w-[18px] shrink-0 text-[#d9534f]" aria-hidden="true" />
          주문취소를 원하실 경우, 도매담당영업사원에게 문의주시기 바랍니다.
        </p>

        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[17px] font-semibold" data-testid="text-section-title">주문 목록</h2>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-[27px] px-3 text-[13px]" data-testid="button-excel-download">
              <Download className="h-4 w-4 mr-1" />
              엑셀 다운로드
            </Button>
            <Button variant="outline" size="sm" className="h-[27px] px-3 text-[13px]" data-testid="button-print">
              <Printer className="h-4 w-4 mr-1" />
              출력하기
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-[0_1px_3px_rgba(0,0,0,0.08)] overflow-hidden [&_th]:h-[35px] [&_th]:bg-[#f7f7f7] [&_th]:text-[14px] [&_th]:text-[#333] [&_td]:text-[14px] [&_td]:py-[5px]">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50 h-10">
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r" data-testid="header-order-date">주문일자</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r" data-testid="header-product-name">제품명</TableHead>

                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-14" data-testid="header-order-qty">주문</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-14" data-testid="header-release-qty">출고</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-20" data-testid="header-unit-price">단가</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-24" data-testid="header-amount">금액</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-24" data-testid="header-expected-date">예정일자</TableHead>

                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 border-r w-20" data-testid="header-status">상태</TableHead>
                <TableHead className="h-10 py-2 text-xs font-semibold text-center text-gray-700 w-16" data-testid="header-cancel">주문취소</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockOrderGroups.map((group, groupIdx) => (
                <>
                  {group.items.map((item, itemIdx) => (
                    <TableRow
                      key={`${groupIdx}-${itemIdx}`}
                      className="h-9 hover:bg-gray-50 border-b"
                      data-testid={`order-row-${groupIdx}-${itemIdx}`}
                    >
                      <TableCell className="py-1 px-3 text-xs text-center border-r">{item.orderDate}</TableCell>
                      <TableCell className="py-1 px-3 text-xs border-r">{item.productName}</TableCell>

                      <TableCell className="py-1 px-3 text-xs text-center border-r">{item.orderQty}</TableCell>
                      <TableCell className="py-1 px-3 text-xs text-center border-r">{item.releaseQty}</TableCell>
                      <TableCell className="py-1 px-3 text-xs text-right border-r">{item.unitPrice.toLocaleString()}</TableCell>
                      <TableCell className="py-1 px-3 text-xs text-right border-r">{item.amount.toLocaleString()}</TableCell>
                      <TableCell className="py-1 px-3 text-xs text-center border-r">{item.expectedDate}</TableCell>

                      <TableCell className="py-1 px-3 text-xs text-center border-r">{item.status}</TableCell>
                      <TableCell className="py-1 px-3 text-xs text-center">{item.cancel}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow
                    key={`summary-${groupIdx}`}
                    className="h-10 bg-blue-50 border-b-2 border-blue-200"
                    data-testid={`order-summary-${groupIdx}`}
                  >
                    <TableCell colSpan={2} className="py-1 px-3 text-xs font-semibold text-gray-700">
                      <span className="text-gray-500 mr-2">주문시간</span>
                      <span>{group.orderTime}</span>
                    </TableCell>
                    <TableCell colSpan={2} className="py-1 px-3 text-xs font-semibold text-gray-700">
                      <span className="text-gray-500 mr-2">주문번호</span>
                      <span>{group.orderNumber}</span>
                    </TableCell>
                    <TableCell colSpan={2} className="py-1 px-3 text-xs font-semibold text-gray-700 text-right">
                      <span className="text-gray-500 mr-2">소계</span>
                    </TableCell>
                    <TableCell className="py-1 px-3 text-xs font-bold text-gray-800 text-right">
                      {group.subtotal.toLocaleString()}
                    </TableCell>
                    <TableCell colSpan={3} className="py-1 px-3"></TableCell>
                  </TableRow>
                </>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <DateRangeDialog
        open={isCalendarOpen}
        onOpenChange={setIsCalendarOpen}
        start={startDate}
        end={endDate}
        onApply={(s, e) => { setStartDate(s); setEndDate(e); setActivePeriod(""); }}
      />
    </div>
  );
}
