"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { LayoutGroup, motion } from "motion/react";
import * as React from "react";
import { duration, ease, spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Switch between views that share one place on the page.
 *
 *   <Tabs defaultValue="overview">
 *     <TabsList>
 *       <TabsTrigger value="overview">Overview</TabsTrigger>
 *       <TabsTrigger value="activity">Activity</TabsTrigger>
 *     </TabsList>
 *     <TabsContent value="overview">…</TabsContent>
 *     <TabsContent value="activity">…</TabsContent>
 *   </Tabs>
 *
 * The indicator slides to the chosen tab with a spring, and the new panel eases in from the
 * side the tab sits on. Arrow keys move between tabs, Home and End jump to the ends.
 */

type TabsState = {
  value: string | undefined;
  /** +1 when the chosen tab is after the previous one, -1 when before. */
  direction: number;
};

const TabsContext = React.createContext<TabsState>({
  value: undefined,
  direction: 0,
});

type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root>;

function Tabs({
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: TabsProps) {
  const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue);
  const value = valueProp ?? uncontrolledValue;
  const [direction, setDirection] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const indicatorGroup = React.useId();

  const handleValueChange = (next: string) => {
    // Which way did we move? Compare the tabs' order in the list.
    const triggers = Array.from(
      root.current?.querySelectorAll<HTMLElement>("[data-slot=tabs-trigger]") ?? [],
    );
    const from = triggers.findIndex((trigger) => trigger.dataset.value === value);
    const to = triggers.findIndex((trigger) => trigger.dataset.value === next);
    setDirection(from === -1 || to === -1 ? 0 : Math.sign(to - from));
    if (valueProp === undefined) setUncontrolledValue(next);
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ value, direction }}>
      <LayoutGroup id={indicatorGroup}>
        <TabsPrimitive.Root
          ref={root}
          data-slot="tabs"
          value={value}
          onValueChange={handleValueChange}
          className={cn("flex flex-col gap-4 data-[orientation=vertical]:flex-row", className)}
          {...props}
        >
          {children}
        </TabsPrimitive.Root>
      </LayoutGroup>
    </TabsContext.Provider>
  );
}

const tabsListVariants = cva("group/tabs-list relative inline-flex w-fit max-w-full items-center", {
  variants: {
    variant: {
      // An inset line rather than a border: the list scrolls sideways, which clips its border.
      // Pills don't scroll, so the highlight's shadow isn't clipped (it would look off-centre).
      underline:
        "gap-1 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none]",
      pills: "gap-1 rounded-lg bg-muted p-1",
    },
    size: {
      sm: "text-xs",
      md: "text-sm",
    },
  },
  defaultVariants: { variant: "underline", size: "md" },
});

type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>;

function TabsList({ className, variant = "underline", size, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant, size }), className)}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  value,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  const { value: active } = React.useContext(TabsContext);
  const selected = active === value;

  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      data-value={value}
      value={value}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap outline-none select-none",
        "text-muted-foreground transition-colors duration-(--duration-fast) ease-(--ease-smooth)",
        "hover:text-foreground data-[state=active]:text-foreground",
        "focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        "h-9 rounded-md px-3 focus-visible:ring-inset",
        "group-data-[variant=pills]/tabs-list:h-8",
        className,
      )}
      {...props}
    >
      {selected && (
        <motion.span
          aria-hidden="true"
          layoutId="tabs-indicator"
          transition={spring.snappy}
          className={cn(
            "absolute",
            "group-data-[variant=underline]/tabs-list:inset-x-1 group-data-[variant=underline]/tabs-list:bottom-0 group-data-[variant=underline]/tabs-list:h-0.5 group-data-[variant=underline]/tabs-list:rounded-full group-data-[variant=underline]/tabs-list:bg-primary",
            "group-data-[variant=pills]/tabs-list:inset-0 group-data-[variant=pills]/tabs-list:rounded-md group-data-[variant=pills]/tabs-list:bg-surface group-data-[variant=pills]/tabs-list:shadow-[0_0_0_1px_var(--color-border),0_1px_2px_rgb(0_0_0/0.05)] dark:group-data-[variant=pills]/tabs-list:bg-background",
          )}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-1.5">{children}</span>
    </TabsPrimitive.Trigger>
  );
}

function TabsContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  const { direction } = React.useContext(TabsContext);
  return (
    <TabsPrimitive.Content asChild {...props}>
      <motion.div
        data-slot="tabs-content"
        initial={{ opacity: 0, x: direction * 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: duration.base, ease: ease.smooth }}
        className={cn(
          "flex-1 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Content>
  );
}

export {
  Tabs,
  TabsContent,
  TabsList,
  type TabsListProps,
  type TabsProps,
  TabsTrigger,
  tabsListVariants,
};
