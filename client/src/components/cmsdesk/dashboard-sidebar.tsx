"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "@/i18n/navigation";
import {
  Settings,
  LogOut,
  GalleryVerticalEnd,
  FolderOpen,
  Image,
  Tags,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useSignOut } from "@better-auth-ui/react";

const sidebarNavItems = [
  // {
  //   href: '/cmsdesk/website',
  //   icon: PanelTop,
  //   label: 'Website',
  // },
  // {
  //   href: '/cmsdesk/nav-menus',
  //   icon: Route,
  //   label: 'Nav Menus',
  // },
  {
    href: "/cmsdesk/resources",
    icon: FolderOpen,
    label: "Tài nguyên",
  },
  {
    href: "/cmsdesk/images",
    icon: Image,
    label: "Hình ảnh",
  },
  {
    href: "/cmsdesk/categories",
    icon: Tags,
    label: "Danh mục",
  },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const { mutate: signOut } = useSignOut(authClient);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      signOut();
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/cmsdesk">
              <SidebarMenuButton size="lg">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <GalleryVerticalEnd className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold">Bảng quản trị</span>
                  <span className="">v1.0.0</span>
                </div>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {sidebarNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} className="w-full">
                    <SidebarMenuButton
                      isActive={
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`)
                      }
                      // tooltip={item.label}
                      className="text-muted-foreground w-full"
                    >
                      <item.icon />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/cmsdesk/settings/account">
              <SidebarMenuButton>
                <Settings className="h-4 w-4" />
                <span>Cài đặt</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              <span>Đăng xuất</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
