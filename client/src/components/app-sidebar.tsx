import { 
  ShoppingCart, 
  ListChecks,
  FileText,
  BarChart3,
  Wallet, 
  ChevronDown,
  ChevronUp,
  Bell,
  ExternalLink,
  UserCircle,
  Sparkles,
  Monitor,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarFooter,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Link, useLocation } from "wouter";



const menuItems = [
  {
    title: "주문하기",
    url: "/order",
    icon: ShoppingCart,
    highlight: true,
  },
  {
    title: "주문관리",
    icon: ListChecks,
    items: [
      { title: "온라인주문내역", url: "/orders/online" },
      { title: "세금계산서", url: "/orders/tax" },
      { title: "약가인하상품", url: "/orders/price-reduction" },
    ],
  },
  {
    title: "매출원장",
    icon: FileText,
    items: [
      { title: "전표일자 기준", url: "/orders/sales" },
      { title: "상품 기준", url: "/orders/sales-product" },
      { title: "일련번호 조회", url: "/orders/serial" },
    ],
  },
  {
    title: "결제",
    icon: Wallet,
    items: [
      { title: "온라인결제", url: "/deposit/balance" },
      { title: "결제내역조회", url: "/deposit/history" },
    ],
  },
  {
    title: "마이페이지",
    url: "/mypage",
    icon: BarChart3,
  },
];

export const footerItems = [
  { title: "유팜몰", url: "https://www.upharmmall.co.kr/", icon: ExternalLink, external: true },
  { title: "고객센터", url: "/notice", icon: Bell, external: false },
  { title: "원격지원", url: "https://www.anydesk.com/", icon: Monitor, external: true },
];

// 선택된 메뉴 칸 색: 빨강이 너무 많아 눈이 피로하지 않도록 차분한 진한 회색을 쓴다.
const SELECTED_BG = "#3a3a3a";

const ICON_ONLY = "group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:py-3 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1";

// 메뉴 앞 아이콘: 둥근 칸 안에 넣고, 지금 보고 있는 메뉴면 붉은 계열로 표시한다.
function IconTile({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f0f2f5] text-[#4b5563]"
      data-active={active || undefined}
    >
      {children}
    </span>
  );
}

export function AppSidebar({ selectedColor }: { selectedColor?: string }) {
  const [location] = useLocation();
  // 동원약품(어두운 빨강)은 다른 버튼과 같은 밝은 빨강으로 맞춘다. 다른 회사는 자기 색 그대로.
  const buttonColor = !selectedColor || selectedColor.toLowerCase() === "#b30000" ? "#d90000" : selectedColor;

  return (
    <Sidebar collapsible="icon" data-testid="sidebar-main" className="border-r">
      <SidebarContent className="py-2">
        <SidebarGroup className="px-2">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {menuItems.map((item) => {
                const groupActive = item.items ? item.items.some((sub) => location === sub.url) : location === item.url;

                if (item.items) {
                  return (
                    <Collapsible key={item.title} asChild defaultOpen className="group/collapsible">
                      <SidebarMenuItem className="my-0">
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            tooltip={item.title}
                            data-testid={`sidebar-menu-${item.title}`}
                            className={`h-[46px] gap-3 rounded-xl px-2 hover:bg-[#f5f6f8] ${ICON_ONLY}`}
                          >
                            <IconTile active={groupActive}>
                              <item.icon className="h-[18px] w-[18px]" />
                            </IconTile>
                            <span className={`text-[16px] font-bold group-data-[collapsible=icon]:text-[11px] group-data-[collapsible=icon]:text-center group-data-[collapsible=icon]:leading-tight ${groupActive ? "text-[#111827]" : "text-[#3a3a3a]"}`}>
                              {item.title}
                            </span>
                            <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-[#9ca3af] transition-transform duration-200 group-data-[state=open]/collapsible:hidden group-data-[collapsible=icon]:hidden" />
                            <ChevronUp className="ml-auto h-4 w-4 shrink-0 text-[#9ca3af] transition-transform duration-200 group-data-[state=closed]/collapsible:hidden group-data-[collapsible=icon]:hidden" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent className="group-data-[collapsible=icon]:hidden">
                          {/* 세로 안내선을 따라 하위 메뉴가 나란히 서도록 한다 */}
                          <SidebarMenuSub className="mx-0 ml-[22px] mt-0.5 mb-1.5 gap-1 border-l-2 border-[#e5e7eb] px-0 py-0">
                            {item.items.map((subItem) => {
                              const isSubActive = location === subItem.url;
                              return (
                                <SidebarMenuSubItem key={subItem.title} className="my-0">
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isSubActive}
                                    data-testid={`sidebar-submenu-${subItem.title}`}
                                    style={isSubActive ? { backgroundColor: SELECTED_BG } : undefined}
                                    className={`ml-3 h-9 rounded-lg py-1 pr-3 text-[15px] transition-colors ${
                                      isSubActive
                                        ? "pl-[26px] !font-bold !text-white"
                                        : "pl-[26px] font-semibold text-[#6b7280] hover:!bg-[#f5f6f8] hover:!text-[#111827]"
                                    }`}
                                  >
                                    <Link href={subItem.url}>
                                      <span>{subItem.title}</span>
                                    </Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              );
                            })}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </SidebarMenuItem>
                    </Collapsible>
                  );
                }

                if (item.highlight) {
                  return (
                    <SidebarMenuItem key={item.title} className="mb-2 mt-1 group-data-[collapsible=icon]:px-0">
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        data-testid={`sidebar-menu-${item.title}`}
                        className={`h-12 justify-center rounded-xl text-white shadow-[0_1px_3px_rgba(0,0,0,0.15)] hover-elevate ${ICON_ONLY}`}
                        style={{ backgroundColor: buttonColor }}
                      >
                        <Link href={item.url!}>
                          <item.icon className="h-5 w-5 shrink-0 group-data-[collapsible=icon]:h-6 group-data-[collapsible=icon]:w-6" />
                          <span className="text-[16px] font-bold group-data-[collapsible=icon]:text-[11px] group-data-[collapsible=icon]:text-center group-data-[collapsible=icon]:leading-tight">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                }

                return (
                  <SidebarMenuItem key={item.title} className="my-0">
                    <SidebarMenuButton
                      asChild
                      isActive={groupActive}
                      tooltip={item.title}
                      data-testid={`sidebar-menu-${item.title}`}
                      className={`h-[46px] gap-3 rounded-xl px-2 hover:bg-[#f5f6f8] data-[active=true]:!bg-[#3a3a3a] data-[active=true]:hover:!bg-[#3a3a3a] ${ICON_ONLY}`}
                    >
                      <Link href={item.url!}>
                        <IconTile active={groupActive}>
                          <item.icon className="h-[18px] w-[18px]" />
                        </IconTile>
                        <span className={`text-[16px] font-bold group-data-[collapsible=icon]:text-[11px] group-data-[collapsible=icon]:text-center group-data-[collapsible=icon]:leading-tight ${groupActive ? "text-white" : "text-[#3a3a3a]"}`}>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="mt-auto p-0">
        <SidebarSeparator />
        <SidebarMenu className="flex w-full min-w-0 flex-col gap-0 py-2 px-2 text-[13px] text-gray-600">
          {footerItems.map((item) => {
            const isActive = !item.external && location === item.url;
            return (
              <SidebarMenuItem key={item.title} className="my-0">
                <SidebarMenuButton 
                  asChild 
                  isActive={isActive}
                  tooltip={item.title}
                  data-testid={`sidebar-footer-${item.title}`}
                  className="h-9 px-3 py-2 hover:bg-sidebar-accent group-data-[collapsible=icon]:h-auto group-data-[collapsible=icon]:py-2 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-1"
                >
                  {item.external ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      <item.icon className="h-4 w-4 shrink-0 group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-5" />
                      <span className="group-data-[collapsible=icon]:text-[10px] group-data-[collapsible=icon]:text-center group-data-[collapsible=icon]:leading-tight text-[16px]">{item.title}</span>
                    </a>
                  ) : (
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4 shrink-0 group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-5" />
                      <span className="group-data-[collapsible=icon]:text-[10px] group-data-[collapsible=icon]:text-center group-data-[collapsible=icon]:leading-tight text-[16px]">{item.title}</span>
                    </Link>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>

      </SidebarFooter>
    </Sidebar>
  );
}
