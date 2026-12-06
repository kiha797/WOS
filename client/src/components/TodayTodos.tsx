import { useLocation } from "wouter";
import { AlertTriangle, ArrowDownRight, Barcode, Undo2, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { todayTodos, type TodoItem } from "@/lib/order-demo";

const toneStyle: Record<TodoItem["tone"], { box: string; badge: string }> = {
  red: { box: "bg-red-50 text-red-600", badge: "bg-red-50 text-red-700 border-red-200" },
  blue: { box: "bg-blue-50 text-blue-600", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  amber: { box: "bg-amber-50 text-amber-600", badge: "bg-amber-50 text-amber-700 border-amber-200" },
  gray: { box: "bg-slate-100 text-slate-600", badge: "bg-slate-100 text-slate-700 border-slate-200" },
};

const icons: Record<TodoItem["kind"], typeof AlertTriangle> = {
  recall: AlertTriangle,
  priceCut: ArrowDownRight,
  returnDue: Undo2,
  serial: Barcode,
};

// 홈 「오늘 확인할 일」: 회수·약가인하·반품기한·일련번호를 한곳에 모아 보여 준다. (현재는 예시 자료)
export default function TodayTodos() {
  const [, setLocation] = useLocation();
  return (
    <Card className="overflow-hidden border border-slate-200/90 bg-white shadow-sm" data-testid="card-today-todos">
      <CardContent className="p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-[17px] font-extrabold tracking-tight text-slate-900">오늘 확인할 일</h2>
          <span className="rounded bg-yellow-300 px-1.5 py-0.5 text-[12px] font-extrabold text-slate-900">NEW</span>
          <span className="ml-auto text-[13px] text-slate-500">내 구매 이력과 자동으로 대조합니다 · 예시 자료</span>
        </div>
        <ul className="grid grid-cols-1 divide-y divide-slate-100 lg:grid-cols-2 lg:divide-y-0">
          {todayTodos.map((todo) => {
            const Icon = icons[todo.kind];
            const tone = toneStyle[todo.tone];
            return (
              <li key={todo.id} className="flex items-center gap-3.5 px-5 py-4 lg:border-b lg:border-slate-100" data-testid={`todo-${todo.id}`}>
                <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", tone.box)}>
                  <Icon className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-bold text-slate-900">{todo.title}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[13px] font-bold", tone.badge)}>{todo.badge}</span>
                  </div>
                  <p className="mt-0.5 text-[13px] leading-snug text-slate-500">{todo.detail}</p>
                </div>
                <Button
                  variant="outline"
                  className="h-10 shrink-0 px-3 text-[14px] font-semibold"
                  onClick={() => setLocation(todo.href)}
                  data-testid={`button-todo-${todo.id}`}
                >
                  {todo.action}
                  <ChevronRight className="ml-0.5 h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
