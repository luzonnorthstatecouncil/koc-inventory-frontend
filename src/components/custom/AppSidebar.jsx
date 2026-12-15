import { useState } from "react";
import { LogOutIcon } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { Sidebar, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { useLogout } from "@/hooks/useLogout";
import { ACCOUNT, NAV_GROUPS, STOCK_APPROVALS } from "@/constants/routes";
import { ROLE_OPTIONS } from "@/constants/options";
import { useGetAllStockApprovalsQuery } from "@/features/api/inventory";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import LogoWordmark from "@/assets/images/logos/logo_wordmark_white.png";
import LogoEmblem from "@/assets/images/logos/logo_emblem.png";

const initials = (name = "") =>
   name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?";

// Shared fade for everything that appears or disappears as the rail opens and closes (matches the 200ms width slide)
const FADE = "transition-opacity duration-200 ease-out motion-reduce:transition-none";

function PendingApprovalsBadge({ compact }) {
   // Page size 1: only the total is needed.
   const { data } = useGetAllStockApprovalsQuery(
      { admin_side: true, status: "pending", page: 1, pageSize: 1 },
      { pollingInterval: 60_000, refetchOnFocus: true },
   );
   const count = data?.pagination?.total ?? 0;
   if (!count) return null;

   return (
      <>
         <span
            className={cn(
               FADE,
               "ml-auto inline-flex h-5 min-w-5.5 shrink-0 items-center justify-center rounded-full bg-emphasis px-1.5 text-xs font-bold text-emphasis-foreground tabular-nums",
               compact && "opacity-0",
            )}
            aria-label={`${count} pending`}
         >
            {count > 99 ? "99+" : count}
         </span>
         {/* Rail version: a dot on the icon's corner */}
         <span
            className={cn(
               FADE,
               "absolute top-1.5 left-7 size-2.5 rounded-full bg-emphasis ring-2 ring-sidebar",
               !compact && "opacity-0",
            )}
            aria-hidden='true'
         />
      </>
   );
}

/** In the icon-only rail the label moves into a tooltip on the right. */
function RailTooltip({ compact, label, children }) {
   // Always mounted (kept shut when expanded) so the wrapped link isn't remounted and its fade can play
   const [open, setOpen] = useState(false);
   return (
      <Tooltip open={compact && open} onOpenChange={setOpen}>
         <TooltipTrigger asChild>{children}</TooltipTrigger>
         <TooltipContent side='right' sideOffset={8}>
            {label}
         </TooltipContent>
      </Tooltip>
   );
}

function NavItem({ item, showBadge, onNavigate, compact }) {
   const location = useLocation();
   const isActive = location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
   const Icon = item.icon;
   const label = item.navTitle ?? item.title;
   // Labels stay mounted and fade, so icons never move while the rail slides
   const labelNode = <span className={cn(FADE, "truncate whitespace-nowrap", compact && "opacity-0")}>{label}</span>;

   if (item.disabled) {
      return (
         <span
            aria-disabled='true'
            title='Coming soon'
            className='flex h-10 items-center gap-3 rounded-md px-3 text-base font-medium text-sidebar-muted/70'
         >
            {Icon && <Icon className='size-5 shrink-0' strokeWidth={1.75} />}
            {labelNode}
         </span>
      );
   }

   return (
      <RailTooltip compact={compact} label={label}>
         <NavLink
            to={item.path}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
               "relative flex h-10 items-center gap-3 rounded-md px-3 text-base font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-hover hover:text-white focus-visible:outline-white",
               isActive && "bg-sidebar-accent font-semibold text-white",
            )}
         >
            {Icon && (
               <Icon
                  className={cn("size-5 shrink-0", isActive ? "text-emphasis" : "text-sidebar-icon")}
                  strokeWidth={1.75}
               />
            )}
            {labelNode}
            {showBadge && <PendingApprovalsBadge compact={compact} />}
         </NavLink>
      </RailTooltip>
   );
}

export function AppSidebar({ user }) {
   const logout = useLogout();
   const { isMobile, setOpenMobile, state } = useSidebar();
   // Icon-only rail on desktop when collapsed (by the user, or by default on Sales); the mobile sheet always shows labels
   const compact = !isMobile && state === "collapsed";
   const roleLabel = ROLE_OPTIONS.find((r) => r.value === user?.role)?.label ?? user?.role;
   const displayName = user?.full_name || user?.fullname || user?.username || "";

   const onNavigate = () => {
      if (isMobile) setOpenMobile(false);
   };

   const signOutButton = (props) => (
      <button
         type='button'
         aria-label='Sign out'
         onClick={() => logout()}
         {...props}
         className={cn(
            "flex size-8 shrink-0 items-center justify-center rounded-md text-sidebar-muted transition-colors hover:bg-sidebar-hover hover:text-white focus-visible:outline-white",
            props.className,
         )}
      >
         <LogOutIcon className='size-5' strokeWidth={1.75} />
      </button>
   );

   return (
      <Sidebar collapsible='icon' className='bg-sidebar'>
         {/* overflow-hidden clips the labels while the rail is narrower than they are */}
         <nav aria-label='Main' className='flex h-full flex-col overflow-hidden bg-sidebar px-3 pt-5 pb-4'>
            {/* Wordmark and emblem cross-fade while the logo area shrinks */}
            <div
               className={cn(
                  "relative -mt-2 shrink-0 transition-[height,margin] duration-200 ease-out motion-reduce:transition-none",
                  compact ? "mb-3 h-16" : "h-30",
               )}
            >
               <img
                  src={LogoWordmark}
                  alt='Knights of Columbus'
                  className={cn(FADE, "absolute top-0 left-0.5 h-30 w-auto max-w-none", compact && "opacity-0")}
               />
               <img
                  src={LogoEmblem}
                  alt=''
                  aria-hidden='true'
                  className={cn(FADE, "absolute top-2.5 left-0 size-11 object-contain", !compact && "opacity-0")}
               />
            </div>

            <ScrollArea className='-mx-3 min-h-0 flex-1' thumbClassName='translate-x-0 bg-white/25'>
               <div className='flex flex-col gap-0.5 px-3'>
                  {NAV_GROUPS.map((group, groupIndex) => {
                     const items = group.items.filter((item) => !item.roles || item.roles.includes(user?.role));
                     if (items.length === 0) return null;

                     return (
                        <div key={group.title} className='flex flex-col gap-0.5'>
                           {/* Heading keeps its height in the rail, where it becomes a divider */}
                           <div
                              className={cn(
                                 "relative px-3 pb-1.5 text-sm font-semibold whitespace-nowrap text-sidebar-muted",
                                 groupIndex > 0 ? "pt-5" : "pt-0",
                              )}
                           >
                              <span className={cn(FADE, compact && "opacity-0")}>{group.title}</span>
                              {groupIndex > 0 && (
                                 <span
                                    aria-hidden='true'
                                    className={cn(
                                       FADE,
                                       "absolute inset-x-1 bottom-3 border-t border-sidebar-border",
                                       !compact && "opacity-0",
                                    )}
                                 />
                              )}
                           </div>
                           {items.map((item) => (
                              <NavItem
                                 key={item.path}
                                 item={item}
                                 onNavigate={onNavigate}
                                 compact={compact}
                                 showBadge={item.path === STOCK_APPROVALS.path && user?.role === "admin"}
                              />
                           ))}
                        </div>
                     );
                  })}
               </div>
            </ScrollArea>

            <div className='mt-4 flex flex-col border-t border-sidebar-border pt-3'>
               <div className='relative flex items-center'>
                  <RailTooltip compact={compact} label={displayName}>
                     <NavLink
                        to={ACCOUNT.path}
                        onClick={onNavigate}
                        className='flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-1 pr-10 transition-colors hover:bg-sidebar-hover focus-visible:outline-white'
                        aria-label={`Account settings for ${displayName}`}
                     >
                        <span className='flex size-9 shrink-0 items-center justify-center rounded-full bg-[#2A4385] text-sm font-semibold text-white'>
                           {initials(displayName)}
                        </span>
                        <span className={cn(FADE, "flex min-w-0 flex-col whitespace-nowrap", compact && "opacity-0")}>
                           <span className='truncate text-base font-semibold text-white'>{displayName}</span>
                           <span className='truncate text-sm text-sidebar-muted'>{roleLabel}</span>
                        </span>
                     </NavLink>
                  </RailTooltip>
                  {signOutButton({
                     title: "Sign out",
                     inert: compact,
                     className: cn(FADE, "absolute right-0", compact && "opacity-0"),
                  })}
               </div>

               {/* Rail: sign out drops below the avatar */}
               <div
                  inert={!compact}
                  className={cn(
                     "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
                     compact ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                  )}
               >
                  <div className='min-h-0 overflow-hidden'>
                     <RailTooltip compact={compact} label='Sign out'>
                        {signOutButton({ className: "mt-1 ml-1.5" })}
                     </RailTooltip>
                  </div>
               </div>
            </div>
         </nav>
         {/* Click the sidebar's edge to collapse or expand it (desktop only; mobile uses the sheet) */}
         {!isMobile && (
            <SidebarRail
               title={compact ? "Expand sidebar" : "Collapse sidebar"}
               aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
            />
         )}
      </Sidebar>
   );
}
