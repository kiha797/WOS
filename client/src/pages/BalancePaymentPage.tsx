import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Wallet, CreditCard, Info } from "lucide-react";

// 잔고 항목(예시 자료). 선택하면 결제금액 칸에 자동으로 들어간다.
const balanceRows = [
  { id: "prevMonth", label: "전월잔고", amount: 11532606 },
  { id: "current", label: "현재잔고", amount: 20370332 },
  { id: "prevDay", label: "전일말 잔고", amount: 19045044 },
  { id: "requested", label: "도매상 결제 요청금액", amount: 11000000 },
];

const cardList = ["BC카드", "삼성카드", "신한카드", "현대카드", "KB국민카드", "롯데카드", "하나카드", "NH농협카드"];
const won = (n: number) => n.toLocaleString() + "원";

function SectionTitle({ icon: Icon, children }: { icon: typeof Wallet; children: string }) {
  return (
    <div className="flex items-center gap-2 border-b-2 border-[#d90000] pb-2">
      <Icon className="h-[22px] w-[22px] text-[#d90000]" aria-hidden="true" />
      <h2 className="text-[19px] font-semibold text-[#222]">{children}</h2>
    </div>
  );
}

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center border-b border-[#eee] h-[59px] last:border-b-0">
      <span className="w-[140px] shrink-0 text-[15px] font-medium text-[#444]">{label}</span>
      <div className="flex items-center gap-2">{children}</div>
    </div>
  );
}

export default function BalancePaymentPage() {
  const [selected, setSelected] = useState("requested");
  const [amountText, setAmountText] = useState("11,000,000");
  const [card, setCard] = useState("BC카드");
  const [num, setNum] = useState(["", "", "", ""]);
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [installment, setInstallment] = useState("0");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);

  const selectedRow = balanceRows.find((r) => r.id === selected);
  const amount = Number(amountText.replace(/[^0-9]/g, "")) || 0;
  const over = !!selectedRow && amount > selectedRow.amount;
  const cardFilled = num.every((n) => n.length === 4) && !!month && !!year;
  // 결제하기 버튼을 누를 수 있는 조건: 금액이 0보다 크고 선택한 잔고를 넘지 않으며 카드 정보가 모두 입력됨
  const canPay = amount > 0 && !over && cardFilled;
  const hint = amount <= 0 ? "결제금액을 입력해 주세요." : over ? "선택한 잔고보다 큰 금액은 결제할 수 없습니다." : !cardFilled ? "카드번호와 유효기간을 모두 입력해 주세요." : "";

  const pickRow = (id: string, amt: number) => {
    setSelected(id);
    setAmountText(amt.toLocaleString());
  };
  const setNumAt = (i: number, v: string) => {
    const next = [...num];
    next[i] = v.replace(/[^0-9]/g, "").slice(0, 4);
    setNum(next);
  };
  const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
  const thisYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => String(thisYear + i));

  const finish = () => {
    setConfirmOpen(false);
    setDoneOpen(true);
    setNum(["", "", "", ""]);
    setMonth("");
    setYear("");
  };

  const selectCls = "h-[38px] bg-white text-[15px]";

  return (
    <div className="wos-page h-full overflow-auto bg-[#f3f3f3] p-[10px]">
      <div className="rounded-lg bg-white p-[25px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="mb-3 flex items-baseline gap-3 border-b border-[#eee] pb-2">
          <h1 className="text-[21px] font-semibold text-[#222]" data-testid="text-page-title">온라인 결제</h1>
          <span className="text-[13px] text-[#999]">거래하신 잔고 결제를 진행합니다.</span>
        </div>

        {/* 잔고금액 */}
        <section className="rounded-xl border border-[#eee] px-[25px] pb-[25px] pt-[22px]" data-testid="section-balance">
          <SectionTitle icon={Wallet}>잔고금액</SectionTitle>
          <div className="mt-[18px] overflow-hidden bg-[#f7f8fa]">
            <div className="grid grid-cols-[1fr_2fr_1fr] border-b border-[#e3e3e3] bg-[#f7f8fa] h-[47px] items-center text-center text-[15px] font-semibold text-[#333]">
              <span>목록</span>
              <span>금액</span>
              <span>선택</span>
            </div>
            {balanceRows.map((row) => (
              <div
                key={row.id}
                className="grid cursor-pointer grid-cols-[1fr_2fr_1fr] items-center h-[48px] border-b border-[#e3e3e3] bg-white text-[15px] hover:bg-[#fcfcfc]"
                onClick={() => pickRow(row.id, row.amount)}
                data-testid={`row-balance-${row.id}`}
              >
                <span className="bg-[#f7f8fa] py-[2px] text-center text-[#444]">{row.label}</span>
                <span className="pr-[33px] text-right font-semibold text-[#222]">{won(row.amount)}</span>
                <span className="flex justify-center">
                  <input
                    type="radio"
                    name="balance"
                    checked={selected === row.id}
                    onChange={() => pickRow(row.id, row.amount)}
                    aria-label={row.label}
                    className="h-[22px] w-[22px] accent-[#d90000]"
                    data-testid={`radio-balance-${row.id}`}
                  />
                </span>
              </div>
            ))}
            <div className="grid grid-cols-[1fr_2fr_1fr] items-center bg-white py-[6px] text-[15px]">
              <span className="bg-[#f7f8fa] py-[8px] text-center font-semibold text-[#222]">결제금액</span>
              <div className="flex items-center justify-end gap-2 pr-[33px]">
                <Input
                  value={amountText}
                  onChange={(e) => {
                    const n = Number(e.target.value.replace(/[^0-9]/g, "")) || 0;
                    setAmountText(n ? n.toLocaleString() : "");
                  }}
                  placeholder="0"
                  inputMode="numeric"
                  className={`h-[39px] w-[220px] rounded-md bg-[#f7f8fa] text-right text-[17px] font-semibold ${over ? "border-[#d90000] text-[#d90000]" : "text-[#d90000]"}`}
                  data-testid="input-payment-amount"
                />
                <span className="text-[15px]">원</span>
              </div>
              <span />
            </div>
          </div>
          {over && selectedRow && (
            <p className="mt-2 flex items-center gap-1 text-[13px] text-[#d90000]" role="alert">
              <Info className="h-4 w-4" aria-hidden="true" />
              선택한 「{selectedRow.label}」 {won(selectedRow.amount)}보다 큰 금액입니다.
            </p>
          )}
        </section>

        {/* 결제 수단 선택 */}
        <section className="mt-[24px] rounded-xl border border-[#eee] px-[25px] pb-[25px] pt-[22px]" data-testid="section-method">
          <SectionTitle icon={CreditCard}>결제 수단 선택</SectionTitle>
          <div className="mt-[18px] flex border-b border-[#ddd]">
            <span className="-mb-px block rounded-t-lg border border-b-white border-[#ddd] bg-white h-[49px] w-[172px] items-center justify-center text-center leading-[47px] text-[15px] font-semibold text-[#d90000]">
              신용카드(신용, 체크)
            </span>
          </div>
          <div className="mt-[24px] rounded-lg border border-[#eee] bg-[#f9fafb] px-[24px] py-[10px]">
            <FormRow label="카드 선택">
              <Select value={card} onValueChange={setCard}>
                <SelectTrigger className={`${selectCls} w-[200px]`} data-testid="select-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cardList.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormRow>
            <FormRow label="카드번호">
              {num.map((v, i) => (
                <Input
                  key={i}
                  value={v}
                  onChange={(e) => setNumAt(i, e.target.value)}
                  type={i === 1 || i === 2 ? "password" : "text"}
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                  aria-label={`카드번호 ${i + 1}번째 4자리`}
                  className="h-[38px] w-[60px] bg-white text-center text-[15px]"
                  data-testid={`input-card-number-${i + 1}`}
                />
              ))}
            </FormRow>
            <FormRow label="유효기간 (월/년)">
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger className={`${selectCls} w-[80px]`} data-testid="select-expiry-month">
                  <SelectValue placeholder="월" />
                </SelectTrigger>
                <SelectContent>
                  {months.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="px-1 text-[#666]">/</span>
              <Select value={year} onValueChange={setYear}>
                <SelectTrigger className={`${selectCls} w-[80px]`} data-testid="select-expiry-year">
                  <SelectValue placeholder="년" />
                </SelectTrigger>
                <SelectContent>
                  {years.map((y) => (
                    <SelectItem key={y} value={y}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormRow>
            <FormRow label="할부개월">
              <Select value={installment} onValueChange={setInstallment}>
                <SelectTrigger className={`${selectCls} w-[120px]`} data-testid="select-installment">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">일시불</SelectItem>
                  {[2, 3, 4, 5, 6].map((n) => (
                    <SelectItem key={n} value={String(n)}>{n}개월</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormRow>
          </div>

          <div className="mt-[22px] flex items-center justify-end gap-4 border-t border-[#eee] pt-[20px]">
            {hint && <span className="text-[13px] text-[#888]" data-testid="text-pay-hint">{hint}</span>}
            <Button
              disabled={!canPay}
              onClick={() => setConfirmOpen(true)}
              className="h-[50px] w-[155px] rounded-lg bg-[#d90000] text-[17px] font-semibold hover:bg-[#b80000] disabled:bg-[#e5b3b3]"
              data-testid="button-payment-submit"
            >
              결제하기
            </Button>
          </div>
          <p className="mt-3 text-right text-[12px] text-[#aaa]">시연용 화면입니다. 실제로 결제되지 않으며 카드번호는 저장하지 않습니다.</p>
        </section>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>결제 내용을 확인해 주세요</DialogTitle>
          </DialogHeader>
          <dl className="space-y-2 text-[15px]">
            <div className="flex justify-between"><dt className="text-[#666]">결제 항목</dt><dd>{selectedRow?.label}</dd></div>
            <div className="flex justify-between"><dt className="text-[#666]">결제금액</dt><dd className="font-semibold text-[#d90000]">{won(amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-[#666]">카드</dt><dd>{card}</dd></div>
            <div className="flex justify-between"><dt className="text-[#666]">할부</dt><dd>{installment === "0" ? "일시불" : `${installment}개월`}</dd></div>
          </dl>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} data-testid="button-pay-cancel">취소</Button>
            <Button className="bg-[#d90000] hover:bg-[#b80000]" onClick={finish} data-testid="button-pay-confirm">결제 진행</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={doneOpen} onOpenChange={setDoneOpen}>
        <DialogContent className="max-w-[360px]">
          <DialogHeader>
            <DialogTitle>시연 완료</DialogTitle>
          </DialogHeader>
          <p className="text-[15px] text-[#444]">시연용 화면이라 실제 결제는 이루어지지 않았습니다.</p>
          <DialogFooter>
            <Button className="bg-[#d90000] hover:bg-[#b80000]" onClick={() => setDoneOpen(false)}>확인</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
