import { cn } from "@/lib/utils";

// 재고 4단계: 즉시출고 / 일부재고 / 품절 / 입고예정 (색 + 글자 + 기호를 함께 써서 색만으로 구분하지 않는다)
export type StockLevel = "ready" | "partial" | "soldout" | "incoming";

export const PARTIAL_STOCK_LIMIT = 10;

export function stockLevel(stock: number, eta?: string): StockLevel {
  if (stock <= 0) return eta ? "incoming" : "soldout";
  return stock < PARTIAL_STOCK_LIMIT ? "partial" : "ready";
}

const styles: Record<StockLevel, { label: string; mark: string; className: string }> = {
  ready: { label: "즉시출고", mark: "✓", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  partial: { label: "일부재고", mark: "⚠", className: "bg-amber-50 text-amber-700 border-amber-200" },
  soldout: { label: "품절", mark: "✕", className: "bg-red-50 text-red-700 border-red-200" },
  incoming: { label: "품절", mark: "✕", className: "bg-red-50 text-red-700 border-red-200" },
};

export function StockChip({ stock, eta, className }: { stock: number; eta?: string; className?: string }) {
  const level = stockLevel(stock, eta);
  const style = styles[level];
  return (
    <span className={cn("inline-flex flex-col items-center gap-0.5 whitespace-nowrap", className)} data-stock-level={level}>
      <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[13px] font-bold", style.className)}>
        <span aria-hidden="true">{style.mark}</span>
        {style.label}
        {stock > 0 && <span className="tabular-nums">{stock.toLocaleString()}</span>}
      </span>
      {level === "incoming" && <span className="text-[12px] font-bold leading-none text-amber-700">입고예정 {eta}</span>}
    </span>
  );
}
