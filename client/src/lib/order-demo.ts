// 시안 단계용 예시 자료입니다. 실제 연동(식약처·심평원 고시, 재고, 성분 정보) 후에는 서버 자료로 바꿉니다.

export type NoticeKind = "recall" | "priceCut" | "discontinued";

export const NOTICE_STYLE: Record<NoticeKind, { label: string; className: string }> = {
  recall: { label: "회수 주의", className: "bg-red-50 text-red-700 border-red-200" },
  priceCut: { label: "약가인하 예정", className: "bg-blue-50 text-blue-700 border-blue-200" },
  discontinued: { label: "생산중지", className: "bg-gray-100 text-gray-700 border-gray-300" },
};

// 제품 id → 고시 안내
export const productNotices: Record<string, NoticeKind[]> = {
  "1": ["discontinued"],
  "2": ["priceCut"],
  "6": ["recall"],
};

// 제품 id → 입고예정일 (품절 품목)
export const restockEta: Record<string, string> = {
  "3": "12/8",
  "6": "12/10",
};

export interface Substitute {
  id: string;
  name: string;
  manufacturer: string;
  packaging: string;
  price: number;
  stock: number;
}

// 제품 id → 동일성분 대체 후보 (참고용. 대체 가능 여부는 약사가 판단)
export const substitutes: Record<string, Substitute[]> = {
  a2: [
    { id: "sa2-1", name: "가나모틴정5mg(예시)", manufacturer: "○○제약", packaging: "500정(병)", price: 49800, stock: 60 },
    { id: "sa2-2", name: "모티나정5mg(예시)", manufacturer: "△△제약", packaging: "500정(병)", price: 50200, stock: 7 },
  ],
  "1": [
    { id: "s1-1", name: "가나요정(예시)", manufacturer: "○○제약", packaging: "30정(병)", price: 2980, stock: 120 },
    { id: "s1-2", name: "가나요캡슐(예시)", manufacturer: "△△제약", packaging: "30캡슐", price: 3150, stock: 6 },
  ],
  "2": [{ id: "s2-1", name: "가나틀록스정(예시)", manufacturer: "□□제약", packaging: "100정(PTP)", price: 22900, stock: 45 }],
  "3": [
    { id: "s3-1", name: "린코주(예시)", manufacturer: "○○제약", packaging: "30앰플", price: 9400, stock: 80 },
    { id: "s3-2", name: "마이신주(예시)", manufacturer: "△△제약", packaging: "30앰플", price: 8900, stock: 14 },
    { id: "s3-3", name: "린코마이신주(예시)", manufacturer: "□□제약", packaging: "10앰플", price: 3300, stock: 3 },
  ],
  "4": [{ id: "s4-1", name: "린코주(예시)", manufacturer: "○○제약", packaging: "300정(PTP)", price: 44800, stock: 22 }],
  "5": [{ id: "s5-1", name: "가나메드정(예시)", manufacturer: "△△제약", packaging: "1,000정(병)", price: 2450, stock: 300 }],
};

export interface TodoItem {
  id: string;
  kind: "recall" | "priceCut" | "returnDue" | "serial";
  title: string;
  badge: string;
  detail: string;
  action: string;
  href: string;
  tone: "red" | "blue" | "amber" | "gray";
}

// 홈 「오늘 확인할 일」 예시. 실제로는 내 구매이력과 고시·반품조건·일련번호를 자동 대조해 만든다.
export const todayTodos: TodoItem[] = [
  {
    id: "recall", kind: "recall", tone: "red",
    title: "회수·판매중지 의약품", badge: "내 구매 3건 해당",
    detail: "최근 6개월 내 구매한 품목·제조번호와 대조한 예시입니다",
    action: "제조번호 확인", href: "/orders/returns",
  },
  {
    id: "price", kind: "priceCut", tone: "blue",
    title: "약가인하 예정", badge: "12품목 · 다음 달 적용",
    detail: "내 재고 기준 예상 보상금·손실액을 미리 볼 수 있습니다",
    action: "예상금액 보기", href: "/orders/price-reduction",
  },
  {
    id: "return", kind: "returnDue", tone: "amber",
    title: "반품 가능 기한 임박", badge: "4건 · 7일 이내",
    detail: "제약사별 반품조건으로 계산한 예시입니다",
    action: "반품 등록", href: "/returns/register",
  },
  {
    id: "serial", kind: "serial", tone: "gray",
    title: "일련번호 확인 필요 입고", badge: "2건",
    detail: "공급내역 보고 대상 중 일련번호가 비어 있는 입고분",
    action: "일련번호 보기", href: "/orders/serial",
  },
];
