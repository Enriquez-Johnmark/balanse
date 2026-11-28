import { useMutation } from "@tanstack/react-query"
import { InboxIcon, LogOutIcon, SettingsIcon, UsersIcon, type LucideIcon } from "lucide-react"
import { Navigate, NavLink, Outlet, useLocation } from "react-router"

import { api, ApiError } from "@/api/client"
import { useMe } from "@/app/queries"
import { Logo } from "@/components/logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"

type NavItem = { to: string; label: string; icon: LucideIcon }

const navigation: NavItem[] = [
  { to: "/", label: "Debtors", icon: UsersIcon },
  { to: "/drafts", label: "Drafts", icon: InboxIcon },
  { to: "/settings", label: "Settings", icon: SettingsIcon },
]

/** The logged-in frame: navigation beside (or, on a phone, above) the page. */
export function AppShell() {
  const me = useMe()
  // Only an ended session means logging in again; anything else (a deploy, a
  // dropped connection) is retried while the Owner stays where they are.
  if (me.error instanceof ApiError && me.error.isNotLoggedIn)
    return <Navigate to="/login" replace />
  return (
    <SidebarProvider>
      {/* The aubergine rail wraps the page, which sits on it as one panel. */}
      <Sidebar variant="inset">
        <SidebarHeader>
          <Logo className="px-2 py-2 text-lg" />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {navigation.map((item) => (
                  <NavMenuItem key={item.to} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <BusinessMenu businessName={me.data?.business_name} email={me.data?.email} />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-2 bg-sidebar px-3 text-sidebar-foreground md:hidden">
          <SidebarTrigger className="size-10 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
          <Logo />
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-10 md:py-10">
          <Outlet />
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}

function NavMenuItem({ item }: { item: NavItem }) {
  const { pathname } = useLocation()
  const isActive = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to)
  const Icon = item.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        render={<NavLink to={item.to} />}
        className="h-10 px-3 text-[0.9375rem] data-active:[&_svg]:text-sidebar-primary"
      >
        <Icon />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function BusinessMenu({ businessName, email }: { businessName?: string; email?: string }) {
  const logOut = useMutation({
    mutationFn: () => api("POST", "/api/logout"),
    onSettled: () => location.assign("/login"),
  })
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <div className="flex flex-col gap-0.5 border-t border-sidebar-border px-3 pt-3 pb-1.5 text-sm">
          {businessName ? (
            <span className="truncate font-semibold">{businessName}</span>
          ) : (
            <Skeleton className="h-4 w-32 bg-sidebar-accent" />
          )}
          {email ? (
            <span className="truncate text-xs text-sidebar-foreground/75">{email}</span>
          ) : null}
        </div>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton
          onClick={() => logOut.mutate()}
          disabled={logOut.isPending}
          className="h-10 px-3"
        >
          <LogOutIcon />
          <span>Log out</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
