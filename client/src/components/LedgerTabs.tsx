import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

// 매출원장 계열 화면 공통 탭: 전표일자 기준 · 상품기준 · 일련번호 조회
const tabs = [
  { label: "전표일자 기준", url: "/orders/sales", testId: "button-criteria-voucher" },
  { label: "상품기준", url: "/orders/sales-product", testId: "button-criteria-product" },
  { label: "일련번호 조회", url: "/orders/serial", testId: "button-criteria-serial" },
];

export default function LedgerTabs({ className }: { className?: string }) {
  const [location, navigate] = useLocation();
  return (
    <div className={cn("flex items-end gap-0.5 pl-6", className)} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.url}
          role="tab"
          aria-selected={location === t.url}
          className={cn("h-11 px-8 text-[17px] font-bold rounded-t", location === t.url ? "bg-[#d90000] text-white" : "bg-[#f0f0f0] text-gray-600 hover:bg-gray-200")}
          onClick={() => navigate(t.url)}
          data-testid={t.testId}
        >{t.label}</button>
      ))}
    </div>
  );
}
