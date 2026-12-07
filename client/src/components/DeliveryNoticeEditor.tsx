import { useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useDeliveryNotice } from "@/hooks/use-delivery-notice";
import {
  DELIVERY_NOTICE_EXAMPLE,
  DELIVERY_NOTICE_MAX_CHARS,
  DELIVERY_NOTICE_MAX_LINES,
  limitDeliveryNotice,
} from "@shared/delivery-notice";

function errorText(error: unknown): string {
  if (!(error instanceof Error)) return "저장하지 못했습니다. 다시 시도해 주세요.";
  const match = error.message.match(/^\d+:\s*([\s\S]*)$/);
  if (match) {
    try {
      const parsed = JSON.parse(match[1]) as { message?: string };
      if (parsed.message) return parsed.message;
    } catch {
      return match[1] || error.message;
    }
  }
  return error.message;
}

// 관리자가 회사별 배송 마감 안내를 적는 창. 저장할 때 관리자 비밀번호를 묻는다. (로고 변경과 같은 방식)
export function DeliveryNoticeEditor({
  company,
  open,
  onOpenChange,
}: {
  company: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { notice, isLoading, isError, refetch, saveNotice, isSaving } = useDeliveryNotice(company);
  const { toast } = useToast();
  const [memo, setMemo] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setMemo(notice?.memo ?? "");
    setEnabled(notice ? notice.enabled : true);
    setError("");
  }, [open, company, notice?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const lines = memo.length === 0 ? 0 : memo.split("\n").length;

  const save = async () => {
    setError("");
    try {
      await saveNotice({ memo: limitDeliveryNotice(memo), enabled });
      toast({ title: "배송 마감 안내를 저장했습니다.", description: enabled ? "주문하기 화면에 표시됩니다." : "표시는 꺼 둔 상태입니다." });
      onOpenChange(false);
    } catch (saveError) {
      setError(errorText(saveError));
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (isSaving && !next) return; onOpenChange(next); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-[520px]" data-testid="dialog-delivery-notice">
        <DialogHeader className="text-left">
          <DialogTitle className="text-[18px] font-bold">{company} 배송 주문 마감 안내 관리</DialogTitle>
          <DialogDescription className="text-[13px] leading-5">
            적은 내용이 이 회사의 주문하기 화면에 그대로 보입니다. 지역마다 한 줄씩 적어 주세요. 시각은 24시간 형식입니다. (오후 2시 30분 → 14:30)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Textarea
              value={memo}
              onChange={(event) => setMemo(limitDeliveryNotice(event.target.value))}
              placeholder="예) 대구 11:00 / 14:30 마감"
              className="h-[140px] resize-y text-[15px] leading-[1.7]"
              aria-label="배송 주문 마감 안내 내용"
              data-testid="textarea-delivery-notice"
              disabled={isSaving}
            />
            <div className="mt-1 flex items-center justify-between text-[12.5px] text-[#888]">
              <button type="button" className="underline" onClick={() => setMemo(DELIVERY_NOTICE_EXAMPLE)} disabled={isSaving}>
                예시 넣기
              </button>
              <span>
                <span className={memo.length >= DELIVERY_NOTICE_MAX_CHARS ? "font-bold text-[#d90000]" : ""}>{memo.length}</span>/{DELIVERY_NOTICE_MAX_CHARS}자 ·{" "}
                <span className={lines >= DELIVERY_NOTICE_MAX_LINES ? "font-bold text-[#d90000]" : ""}>{lines}</span>/{DELIVERY_NOTICE_MAX_LINES}줄
              </span>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-[14px]">
            <Switch className="data-[state=checked]:bg-[#d90000]" checked={enabled} onCheckedChange={setEnabled} disabled={isSaving} data-testid="switch-delivery-notice" />
            <span>
              <b>주문하기 화면에 표시하기</b>
              <span className="block text-[12.5px] text-[#888]">끄면 표시만 사라지고 내용은 지워지지 않습니다.</span>
            </span>
          </label>

          {error && (
            <p role="alert" className="rounded-md border border-[#efc9c5] bg-[#fff2f0] px-3 py-2 text-[13px] text-[#a43f35]">{error}</p>
          )}
          {isError && !error && (
            <p role="alert" className="flex items-center justify-between rounded-md border border-[#efc9c5] bg-[#fff2f0] px-3 py-2 text-[13px] text-[#a43f35]">
              <span>저장된 내용을 불러오지 못했습니다.</span>
              <button type="button" className="font-semibold underline" onClick={() => void refetch()}>다시 시도</button>
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>취소</Button>
            <Button
              type="button"
              onClick={() => void save()}
              disabled={isSaving || isLoading || isError}
              className="bg-[#d90000] text-white hover:bg-[#b80000]"
              data-testid="button-save-delivery-notice"
            >
              {isSaving && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? "저장 중..." : "저장"}
            </Button>
          </div>
          <p className="text-[12px] text-[#999]">저장할 때 관리자 비밀번호를 묻습니다. 마지막 수정 시각은 자동으로 기록됩니다.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
