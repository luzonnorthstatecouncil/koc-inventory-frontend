import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertCircle, BadgeAlert } from "lucide-react";

export default function ITabs({ defaultValue, items, className, triggerClassName, tabListClassName, onTabChange }) {
   return (
      <div className={cn(className, "flex w-full flex-col gap-4 sm:gap-6")}>
         <Tabs defaultValue={defaultValue} onValueChange={onTabChange}>
            <ScrollArea orientation='horizontal' className='mb-2 max-w-full'>
               <TabsList className={cn("flex-nowrap justify-start w-fit", tabListClassName)}>
                  {items.map((item) => (
                     <TabsTrigger key={item.value} value={item.value} className={cn(triggerClassName, "relative text-xs sm:text-sm whitespace-nowrap")}>
                        {item.label}
                        {item.hasError && <AlertCircle className='size-3 sm:size-4 text-destructive' />}
                     </TabsTrigger>
                  ))}
               </TabsList>
            </ScrollArea>
            {items.map((item) => (
               <TabsContent key={item.value} value={item.value}>
                  {item.content}
               </TabsContent>
            ))}
         </Tabs>
      </div>
   );
}
