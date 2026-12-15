import Sidebar from "@/components/custom/Sidebar";
import BaseLayout from "./BaseLayout";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/custom/AppSidebar";
import { AppSidebarSkeleton } from "@/components/custom/AppSidebarSkeleton";
import Title from "@/components/custom/Title";
import { useUser } from "@/hooks/useUser";
import { Menu } from "lucide-react";
import Logo from "@/assets/images/logos/logo_emblem.png";
import LogoWordmark from "@/assets/images/logos/logo_wordmark_white.png";
import LoadingState from "@/components/custom/LoadingState";
import EmptyLayout from "./EmptyLayout";
import { useLocation } from "react-router-dom";
import Paragraph from "@/components/custom/Paragraph";
import { cn } from "@/lib/utils";
import QuickActions from "@/components/custom/QuickActions";
import { useCallback, useEffect, useState } from "react";

// The user's choice is kept per context: Sales starts as an icon rail (the till needs the width), other pages open.
const storageKey = (isSales) => (isSales ? "sidebar_open_sales" : "sidebar_open");

function readSidebarPref(isSales) {
   try {
      const stored = localStorage.getItem(storageKey(isSales));
      return stored === null ? !isSales : stored === "true";
   } catch {
      return !isSales; // storage blocked (private mode, etc.)
   }
}

// Every page mounts its own layout, so remember the sidebar's on-screen state between pages.
let lastSidebarOpen = null;

/**
 * Returns [open, setOpen] for the SidebarProvider. A freshly mounted layout starts at the previous page's state
 * and switches to this page's preference after the first paint, so the sidebar slides instead of jumping.
 * Toggling (rail, Ctrl/Cmd+B) applies immediately and is saved to localStorage.
 */
function useSidebarOpen(isSales) {
   const [target, setTarget] = useState(() => readSidebarPref(isSales));
   const [open, setOpen] = useState(() => lastSidebarOpen ?? target);

   useEffect(() => {
      setTarget(readSidebarPref(isSales));
   }, [isSales]);

   useEffect(() => {
      if (open === target) {
         lastSidebarOpen = open;
         return;
      }
      // Two frames: the first lets the browser paint the starting width, the second starts the transition
      let second;
      const first = requestAnimationFrame(() => {
         second = requestAnimationFrame(() => setOpen(target));
      });
      return () => {
         cancelAnimationFrame(first);
         cancelAnimationFrame(second);
      };
   }, [open, target]);

   const change = useCallback(
      (value) => {
         setTarget(value);
         setOpen(value);
         lastSidebarOpen = value;
         try {
            localStorage.setItem(storageKey(isSales), String(value));
         } catch {
            // not persisted; the choice still applies for this visit
         }
      },
      [isSales],
   );

   return [open, change];
}

export default function PageLayout({ children, pageTitle, pageDescription, route }) {
   const user = useUser();
   const location = useLocation();
   const isSales = location.pathname?.includes("/sales");
   const [sidebarOpen, setSidebarOpen] = useSidebarOpen(isSales);

   return (
      // Collapsible to an icon rail; Sales starts collapsed (see useSidebarOpen)
      <SidebarProvider open={sidebarOpen} onOpenChange={setSidebarOpen} style={{ "--sidebar-width-icon": "4.25rem" }}>
         {!user?.role ? <AppSidebarSkeleton /> : <AppSidebar user={user} />}

         <BaseLayout
            className={cn("flex-col w-full max-md:pt-16! max-lg:pt-18!", isSales && "lg:mt-0 lg:pr-0 lg:py-0")}
         >
            {/* Mobile/Tablet Header with Sidebar Trigger */}
            <header className='flex items-center justify-center gap-3 lg:hidden w-full fixed top-0 left-0 bg-primary mb-2 p-2 md:py-0 md:px-4 z-10'>
               <SidebarTrigger className='text-white'>
                  <Menu />
               </SidebarTrigger>

               <img src={Logo} alt='Logo' className='h-10 w-auto mx-auto -translate-x-1/2 block md:hidden' />
               <img
                  src={LogoWordmark}
                  alt='Logo Wordmark'
                  className='h-16 w-auto mx-auto -translate-x-2 hidden md:block'
               />
            </header>
            {/* Content column: capped and centred on wide screens; Sales keeps the full width for the till */}
            <div className={cn("flex w-full flex-col", !isSales && "mx-auto max-w-7xl")}>
               {pageTitle && <Title className='text-base md:text-3xl font-bold sm:mb-2 md:mb-0'>{pageTitle}</Title>}

               {pageDescription && (
                  <Paragraph className='text-sm md:text-base! text-muted-foreground mb-2'>{pageDescription}</Paragraph>
               )}

               <div className='w-full'>
                  {!user?.role ? (
                     <LoadingState />
                  ) : route?.roles && !route?.roles.includes(user?.role) && user ? (
                     <EmptyLayout>
                        <Title className='mb-12'>You do not have permission to view this page.</Title>
                     </EmptyLayout>
                  ) : route?.disabled ? (
                     <EmptyLayout>
                        <Title className='mb-12'>This page is under development.</Title>
                     </EmptyLayout>
                  ) : (
                     children
                  )}
               </div>
            </div>
         </BaseLayout>

         {/* Restock / assemble shortcuts that any page can open */}
         {user?.role && <QuickActions />}
      </SidebarProvider>
   );
}
