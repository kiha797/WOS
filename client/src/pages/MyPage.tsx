import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLocation } from "wouter";

// 아래 표 자료는 모두 예시입니다.
const recentOrders = [
  { orderNo: "2026030619002794", orderDate: "2026-03-06 19:00", note: "진코액스정80mg 외 1종", orderAmt: 259500, approvedAmt: 259500, status: "승인완료" },
  { orderNo: "2026030614120763", orderDate: "2026-03-06 14:12", note: "마운자로프리필드펜주2.5mg", orderAmt: 1390500, approvedAmt: 1390500, status: "승인완료" },
  { orderNo: "2026030614111879", orderDate: "2026-03-06 14:11", note: "조인스정200mg 외 4종", orderAmt: 315680, approvedAmt: 315680, status: "승인완료" },
  { orderNo: "2026030610160967", orderDate: "2026-03-06 10:16", note: "자큐보구강봉해정20mg", orderAmt: 546600, approvedAmt: 546600, status: "승인완료" },
  { orderNo: "2026030520455928", orderDate: "2026-03-05 20:46", note: "소론도정", orderAmt: 16000, approvedAmt: 16000, status: "승인완료" },
];

interface FreqProduct {
  manufacturer: string;
  productName: string;
  tags: string[];
  spec: string;
  price: number;
  stock: number;
  totalQty: string;
  orderCount: string;
  avgQty: string;
}

const freqProducts: FreqProduct[] = [
  { manufacturer: "국제약품", productName: "후메토룬점안액", tags: ["전", "보"], spec: "5ml", price: 1675, stock: 269, totalQty: "", orderCount: "", avgQty: "" },
  { manufacturer: "한림제약", productName: "포소드점안액", tags: ["전", "보"], spec: "10ml", price: 1110, stock: 706, totalQty: "", orderCount: "", avgQty: "" },
  { manufacturer: "대우제약", productName: "브롬펜점안액", tags: ["전", "보"], spec: "6mL/1병", price: 1811, stock: 323, totalQty: "", orderCount: "", avgQty: "" },
  { manufacturer: "한림제약", productName: "퀴노비드안연고3mg", tags: ["전", "보"], spec: "5g", price: 2545, stock: 629, totalQty: "", orderCount: "", avgQty: "" },
  { manufacturer: "알파제약", productName: "라노탄점안액", tags: ["전", "보", "냉"], spec: "2.5ml", price: 11533, stock: 12, totalQty: "", orderCount: "", avgQty: "" },
];

const notices = [
  { text: "[기타][데일리팜]단독·유통 공통'...", date: "2023-03-03" },
  { text: "[기타][의확신문]의약품 유통마진빠고...", date: "2022-07-04" },
  { text: "[기타][데일리팜]가름값 뛰고 최저임...", date: "2022-06-30" },
  { text: "[기타][데일리팜]내년 최저임금 96...", date: "2022-06-30" },
  { text: "[기타][데일리팜]유통업계 '인슐린...", date: "2022-06-23" },
];

function TagBadge({ tag }: { tag: string }) {
  if (tag === "전") return <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5 bg-blue-50 text-blue-700 border-blue-300 font-normal">전</Badge>;
  if (tag === "보") return <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5 bg-green-50 text-green-700 border-green-300 font-normal">보</Badge>;
  if (tag === "냉") return <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5 bg-sky-50 text-sky-700 border-sky-300 font-normal">냉</Badge>;
  return null;
}

const TABLE = "[&_th]:h-[52px] [&_th]:bg-[#f7f7f7] [&_th]:text-[15px] [&_th]:font-bold [&_th]:text-[#222] [&_td]:text-[14px]";
const BOX = "mb-[18px] rounded-xl bg-white px-[30px] pb-[28px] pt-[26px] shadow-[0_1px_4px_rgba(0,0,0,0.08)]";

export default function MyPage() {
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<"frequent" | "wishlist">("frequent");
  const [orderQtys, setOrderQtys] = useState<Record<number, string>>(
    Object.fromEntries(freqProducts.map((_, i) => [i, "0"]))
  );
  const extra = [
    { totalQty: "1,245", orderCount: "12", avgQty: "104" },
    { totalQty: "890", orderCount: "9", avgQty: "99" },
    { totalQty: "2,310", orderCount: "20", avgQty: "115" },
    { totalQty: "655", orderCount: "7", avgQty: "94" },
    { totalQty: "120", orderCount: "11", avgQty: "11" },
  ];
  const summary = [
    { label: "전월잔고", value: 120108650 },
    { label: "거래금액", value: 23132631 },
    { label: "결제금액", value: 0 },
    { label: "당월잔고", value: 143241281 },
  ];
  const wishlist: FreqProduct[] = [];
  const list = activeTab === "frequent" ? freqProducts : wishlist;

  return (
    <div className="wos-page h-full overflow-auto bg-[#f3f3f3] p-[10px]">
      <div className="rounded-lg bg-white p-[18px] shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
        <div className="mb-[10px] border-b border-[#eee] pb-1">
          <h1 className="text-[26px] font-semibold text-[#222]" data-testid="text-page-title">내 거래현황</h1>
          <p className="sr-only" data-testid="text-welcome">새봄약국(OOO)님 환영합니다.</p>
        </div>

        <div className="mb-[30px] grid grid-cols-4 gap-[22px]">
          {summary.map((c) => (
            <div key={c.label} className="flex h-[118px] flex-col items-center justify-center rounded-xl border border-[#eee] bg-[#f9fafb] shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
              <span className="text-[16px] text-[#333]">{c.label}</span>
              <span className="mt-1 text-[#222]" data-testid={`text-${c.label}`}>
                <b className="text-[28px] font-bold">{c.value.toLocaleString()}</b><span className="text-[16px]">원</span>
              </span>
            </div>
          ))}
        </div>

        <section className={BOX} data-testid="section-recent-orders">
          <div className="mb-[24px] flex items-baseline justify-between">
            <h2 className="text-[20px] font-semibold text-[#222]">최근 주문내역 <span className="text-[14px] font-normal text-[#999]">| 1주일</span></h2>
            <button className="text-[14px] text-[#666] hover:underline" onClick={() => setLocation("/orders/online")} data-testid="button-order-more">더보기 &gt;</button>
          </div>
          <div className={`overflow-hidden border-b border-[#ddd] ${TABLE}`}>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#f7f7f7]">
                  <TableHead className="w-[320px] text-center">주문번호(주문일)</TableHead>
                  <TableHead className="text-center">적요</TableHead>
                  <TableHead className="w-[200px] text-center">주문금액</TableHead>
                  <TableHead className="w-[200px] text-center">승인금액</TableHead>
                  <TableHead className="w-[200px] text-center">주문상태</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((o, i) => (
                  <TableRow key={i} className="h-[64px]" data-testid={`row-order-${i}`}>
                    <TableCell className="text-center">
                      <div className="font-medium text-[#222]">{o.orderNo}</div>
                      <div className="text-[13px] text-[#999]">{o.orderDate}</div>
                    </TableCell>
                    <TableCell className="text-center">{o.note}</TableCell>
                    <TableCell className="text-center">{o.orderAmt.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{o.approvedAmt.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{o.status}</TableCell>
                  </TableRow>
                ))}
                {recentOrders.length === 0 && (
                  <TableRow className="h-[118px] hover:bg-transparent"><TableCell colSpan={5} className="text-center text-[15px] text-[#999]">주문하신 내역이 없습니다.</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className={BOX} data-testid="section-frequent">
          <div className="mb-[24px] flex items-center justify-between">
            <div className="flex gap-2">
              {([["frequent", "다빈도 주문상품"], ["wishlist", "관심상품"]] as const).map(([k, label]) => (
                <button
                  key={k}
                  onClick={() => setActiveTab(k)}
                  className={`h-[53px] rounded-full border px-[24px] text-[16px] ${activeTab === k ? "border-[#3a3a3a] bg-[#3a3a3a] font-semibold text-white" : "border-[#ddd] bg-white text-[#666] hover:bg-[#fafafa]"}`}
                  data-testid={`button-tab-${k}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button className="text-[14px] text-[#666] hover:underline" onClick={() => setLocation("/order")} data-testid="button-freq-more">더보기 &gt;</button>
          </div>
          <div className={`overflow-hidden border-b border-[#ddd] ${TABLE}`}>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#f7f7f7]">
                  {["제조사명", "상품명", "규격", "판매가", "재고", "총수량", "주문횟수", "평균수량", "주문수량", "비고"].map((h) => (
                    <TableHead key={h} className="h-[52px] text-center">{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((p, i) => (
                  <TableRow key={i} className="h-[56px]" data-testid={`row-freq-${i}`}>
                    <TableCell className="text-center text-[#555]">{p.manufacturer}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center justify-center gap-1">
                        {p.tags.map((t) => <TagBadge key={t} tag={t} />)}
                        <span className="font-medium">{p.productName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{p.spec}</TableCell>
                    <TableCell className="text-center">{p.price.toLocaleString()}</TableCell>
                    <TableCell className="text-center">{p.stock}</TableCell>
                    <TableCell className="text-center">{extra[i]?.totalQty}</TableCell>
                    <TableCell className="text-center">{extra[i]?.orderCount}</TableCell>
                    <TableCell className="text-center">{extra[i]?.avgQty}</TableCell>
                    <TableCell className="text-center">
                      <Input
                        value={orderQtys[i] ?? "0"}
                        onChange={(e) => setOrderQtys((q) => ({ ...q, [i]: e.target.value.replace(/[^0-9]/g, "") }))}
                        inputMode="numeric"
                        aria-label={`${p.productName} 주문수량`}
                        className="mx-auto h-[34px] w-[64px] text-center text-[14px]"
                        data-testid={`input-qty-${i}`}
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Button size="sm" className="h-[30px] bg-[#3a3a3a] px-3 text-[13px] hover:bg-[#222222]" onClick={() => setLocation("/order")} data-testid={`button-order-${i}`}>주문하기</Button>
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && (
                  <TableRow className="h-[56px] hover:bg-transparent">
                    <TableCell colSpan={10} className="text-center text-[15px] text-[#999]" data-testid="text-empty-products">
                      {activeTab === "frequent" ? "등록된 다빈도 주문상품이 없습니다." : "등록된 관심상품이 없습니다."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className={BOX} data-testid="section-inquiry">
          <h2 className="mb-[24px] text-[20px] font-semibold text-[#222]">나의 상담현황</h2>
          <div className={`overflow-hidden border-b border-[#ddd] ${TABLE}`}>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-[#f7f7f7]">
                  <TableHead className="text-center">구분</TableHead>
                  <TableHead className="text-center">답변대기</TableHead>
                  <TableHead className="text-center">답변완료</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[["1:1문의", 0, 0], ["주문문의", 0, 0]].map(([k, w, d]) => (
                  <TableRow key={k as string} className="h-[64px]">
                    <TableCell className="text-center">{k}</TableCell>
                    <TableCell className="text-center font-medium">{w}</TableCell>
                    <TableCell className="text-center font-medium">{d}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </div>
  );
}
