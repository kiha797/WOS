import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { DeliveryNotice, DeliveryNoticesResponse } from "@shared/delivery-notice";

export const DELIVERY_NOTICES_QUERY_KEY = ["/api/delivery-notices"] as const;

export function useDeliveryNotice(company: string) {
  const query = useQuery<DeliveryNoticesResponse>({
    queryKey: DELIVERY_NOTICES_QUERY_KEY,
    queryFn: async () => (await apiRequest("GET", "/api/delivery-notices")).json(),
  });

  const saveMutation = useMutation({
    mutationFn: async ({ memo, enabled }: { memo: string; enabled: boolean }) => {
      const path = `/api/delivery-notices/${encodeURIComponent(company)}`;
      return (await apiRequest("PUT", path, { memo, enabled })).json() as Promise<DeliveryNoticesResponse>;
    },
    onSuccess: (response) => {
      queryClient.setQueryData(DELIVERY_NOTICES_QUERY_KEY, response);
    },
  });

  const notice: DeliveryNotice | undefined = query.data?.notices.find((item) => item.company === company);

  return {
    ...query,
    notice,
    saveNotice: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
}

// 주문하기 화면의 「내용 수정」 링크가 관리 창을 열 때 쓰는 신호
export const OPEN_DELIVERY_NOTICE_EDITOR = "wos:open-delivery-notice-editor";
