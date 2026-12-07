import { useEffect, useRef, useState } from "react";
import { Clock } from "lucide-react";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { OPEN_DELIVERY_NOTICE_EDITOR, useDeliveryNotice } from "@/hooks/use-delivery-notice";

// 주문하기 화면 제목 줄의 빈 곳에 놓는 작은 알약. 눌러서 관리자가 적은 마감 안내 전체를 본다.
export function DeliveryNoticeChip({ company }: { company: string }) {
  const { notice } = useDeliveryNotice(company);
  const memo = notice?.memo.trim() ?? "";
  const show = Boolean(notice && notice.enabled && memo);
  // 자리가 좁으면 글자는 빼고 시계 아이콘만 남긴다. (다른 버튼과 겹치지 않게)
  const boxRef = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const measure = () => setCompact(box.clientWidth < 140);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, [show]);
  if (!notice || !show) return null;

  const modified = (() => {
    const date = new Date(notice.updatedAt);
    return Number.isNaN(date.getTime()) ? "" : format(date, "yyyy-MM-dd HH:mm");
  })();

  return (
    <div ref={boxRef} className="flex min-w-0 flex-1 justify-center">
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          title={memo}
          aria-label="배송 마감 안내"
          className={`inline-flex h-[27px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[#e3e5e8] bg-[#f9fafb] text-[13px] font-semibold text-[#333] hover:bg-[#f1f3f5] ${compact ? "w-[27px] shrink-0 justify-center px-0" : "max-w-full px-[11px]"}`}
          data-testid="button-delivery-notice"
        >
          <Clock className="h-[14px] w-[14px] shrink-0 text-[#555]" aria-hidden="true" />
          {!compact && <span>배송 마감 안내</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="center" className="w-[400px] max-w-[92vw] p-4" data-testid="popover-delivery-notice">
        <h4 className="mb-2 flex items-center gap-1.5 text-[15px] font-bold text-[#222]">
          <Clock className="h-4 w-4" aria-hidden="true" /> 배송 주문 마감 안내
        </h4>
        <div className="whitespace-pre-wrap break-words rounded-md border border-[#eee] bg-[#f9fafb] px-3 py-2.5 text-[15px] font-medium leading-[1.8] text-[#222]" data-testid="text-delivery-notice">
          {memo}
        </div>
        <p className="mt-2 text-[12.5px] leading-[1.5] text-[#777]">
          {modified && <>마지막 수정: {modified}<br /></>}
          배송 상황에 따라 마감 시각이 달라질 수 있습니다. 마감 후에도 주문은 가능하며 다음 배송분으로 접수됩니다.
        </p>
        <div className="mt-1 text-right">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_DELIVERY_NOTICE_EDITOR))}
            className="text-[12px] text-[#999] underline hover:text-[#555]"
            data-testid="link-edit-delivery-notice"
          >
            내용 수정(관리자)
          </button>
        </div>
      </PopoverContent>
    </Popover>
    </div>
  );
}
