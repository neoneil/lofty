"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { useEffect, useSyncExternalStore } from "react";
import Link, { type LinkProps } from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

type Props = LinkProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps | "onClick"> & {
    children: ReactNode;
    onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
    pendingLabel?: string;
    compactPending?: boolean;
  };

type NavigationSnapshot = { targetHref: string | null; fromLocation: string | null };

let navigationSnapshot: NavigationSnapshot = { targetHref: null, fromLocation: null };
const navigationListeners = new Set<() => void>();

function subscribeToNavigation(listener: () => void) {
  navigationListeners.add(listener);
  return () => navigationListeners.delete(listener);
}

function getNavigationSnapshot() {
  return navigationSnapshot;
}

function updateNavigationSnapshot(next: NavigationSnapshot) {
  navigationSnapshot = next;
  navigationListeners.forEach((listener) => listener());
}

export function PendingNavigationLink({ children, className = "", onClick, pendingLabel = "正在加载题目", compactPending = false, ...props }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const navigation = useSyncExternalStore(subscribeToNavigation, getNavigationSnapshot, getNavigationSnapshot);
  const locationKey = `${pathname}?${searchParams.toString()}`;
  const targetHref = typeof props.href === "string" ? props.href : props.href.pathname ?? "";
  const pending = navigation.targetHref === targetHref && navigation.fromLocation === locationKey;

  useEffect(() => {
    if (navigationSnapshot.fromLocation && navigationSnapshot.fromLocation !== locationKey) {
      updateNavigationSnapshot({ targetHref: null, fromLocation: null });
    }
  }, [locationKey]);

  useEffect(() => {
    if (!pending) return;
    const timeout = window.setTimeout(() => {
      if (navigationSnapshot.targetHref === targetHref && navigationSnapshot.fromLocation === locationKey) {
        updateNavigationSnapshot({ targetHref: null, fromLocation: null });
      }
    }, 12000);
    return () => window.clearTimeout(timeout);
  }, [locationKey, pending, targetHref]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const currentHref = searchParams.size > 0 ? `${pathname}?${searchParams.toString()}` : pathname;
    if (typeof props.href === "string" && props.href === currentHref) return;
    if (navigationSnapshot.targetHref && navigationSnapshot.fromLocation === locationKey) {
      event.preventDefault();
      return;
    }
    updateNavigationSnapshot({ targetHref, fromLocation: locationKey });
  }

  return (
    <Link
      {...props}
      onClick={handleClick}
      aria-busy={pending}
      className={`relative [container-type:inline-size] ${pending ? "pointer-events-none cursor-wait" : ""} ${className}`}
    >
      {children}
    </Link>
  );
}
