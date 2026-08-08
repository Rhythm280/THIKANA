"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { ChevronDown } from "lucide-react";
import { cn } from "@/src/lib/utils";

const NavigationMenu = React.forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<"nav"> & { viewport?: boolean }
>(({ className, children, viewport = true, ...props }, ref) => (
    <nav ref={ref} className={cn("relative z-10 flex max-w-max items-center", className)} {...props}>
        {children}
        {viewport && <NavigationMenuViewport />}
    </nav>
));
NavigationMenu.displayName = "NavigationMenu";

const NavigationMenuList = React.forwardRef<HTMLUListElement, React.ComponentPropsWithoutRef<"ul">>(({ className, ...props }, ref) => (
    <ul ref={ref} className={cn("group flex flex-1 list-none items-center justify-center gap-1", className)} {...props} />
));
NavigationMenuList.displayName = "NavigationMenuList";

const NavigationMenuItem = React.forwardRef<HTMLLIElement, React.ComponentPropsWithoutRef<"li">>(({ className, ...props }, ref) => (
    <li ref={ref} className={cn("relative", className)} {...props} />
));
NavigationMenuItem.displayName = "NavigationMenuItem";

const navigationMenuTriggerStyle = cva(
    "group inline-flex h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-[#2C3E2D]/5 hover:text-[#2C3E2D] focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-[#2C3E2D]/10 data-[state=open]:bg-[#2C3E2D]/10",
);

const NavigationMenuTrigger = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<"button">>(({ className, children, ...props }, ref) => (
    <button ref={ref} className={cn(navigationMenuTriggerStyle(), "text-[#2C3E2D]", className)} {...props}>
        {children}
        <ChevronDown className="relative top-[1px] ml-1 h-3 w-3 transition duration-200 group-data-[state=open]:rotate-180" />
    </button>
));
NavigationMenuTrigger.displayName = "NavigationMenuTrigger";

const NavigationMenuContent = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<"div">>(({ className, ...props }, ref) => (
    <div ref={ref} className={cn("absolute top-full mt-1 w-max rounded-2xl border border-[#2C3E2D]/10 bg-white/90 p-2 shadow-lg backdrop-blur-md", className)} {...props} />
));
NavigationMenuContent.displayName = "NavigationMenuContent";

type NavigationMenuLinkProps = React.ComponentPropsWithoutRef<"a">;

const NavigationMenuLink = React.forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(({ className, children, ...props }, ref) => (
    <a ref={ref} className={cn(navigationMenuTriggerStyle(), "text-[#2C3E2D]", className)} {...props}>
        {children}
    </a>
));
NavigationMenuLink.displayName = "NavigationMenuLink";

const NavigationMenuViewport = () => null;

export {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
};
