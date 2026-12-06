import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

// 매출원장 계열 화면 공통 탭: 날짜별 거래내역 · 상품별 거래내역 · 일련번호 조회
const tabs = [
  { label: "날짜별 거래내역", url: "/orders/sales", testId: "button-criteria-voucher" },
  { label: "상품별 거래내역", url: "/orders/sales-product", testId: "button-criteria-product" },
  { label: "일련번호 조회", url: "/orders/serial", testId: "button-criteria-serial" },
];

export default function LedgerTabs({ className }: { className?: string }) {
  const [location, navigate] = useLocation();
  return (
    <div className={cn("flex items-end gap-0.5 pl-[15px]", className)} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.url}
          role="tab"
          aria-selected={location === t.url}
          className={cn("h-[35px] px-5 text-[14px] font-semibold rounded-t whitespace-nowrap", location === t.url ? "bg-[#d90000] text-white" : "bg-[#f5f5f5] text-[#666] hover:bg-gray-200")}
          onClick={() => navigate(t.url)}
          data-testid={t.testId}
        >{t.label}</button>
      ))}
    </div>
  );
}
