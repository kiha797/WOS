// 주문하기 화면의 「배송 마감 안내」 메모: 화면과 서버가 같은 제한을 쓴다.
export const DELIVERY_NOTICE_MAX_CHARS = 200;
export const DELIVERY_NOTICE_MAX_LINES = 5;

export type DeliveryNotice = {
  company: string;
  memo: string;
  enabled: boolean;
  updatedAt: string;
};

export type DeliveryNoticesResponse = { notices: DeliveryNotice[] };

// 줄 수·글자 수 제한에 맞춘다. (앞뒤 공백 제거, 빈 줄 제거는 하지 않고 입력 그대로 둔다)
export function limitDeliveryNotice(text: string): string {
  const normalized = text.replace(/\r\n?/g, "\n");
  const lines = normalized.split("\n").slice(0, DELIVERY_NOTICE_MAX_LINES).join("\n");
  return lines.slice(0, DELIVERY_NOTICE_MAX_CHARS);
}

export const DELIVERY_NOTICE_EXAMPLE = "대구 11:00 / 14:30 마감\n구미·영주·봉화 08:30 마감\n포항·경주 10:10 마감";
