"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

const prefetched = new Set<string>();

/**
 * Keeps secondary-route prefetches out of the initial critical path (`prefetch={false}`), then
 * warms the route as soon as the visitor shows intent (hover, focus, or touch).
 */
export default function PrefetchLink({
  href,
  onPointerEnter,
  onFocus,
  onTouchStart,
  ...rest
}: ComponentProps<typeof Link>) {
  const router = useRouter();
  const target = typeof href === "string" ? href : null;
  const warm = () => {
    if (!target || !target.startsWith("/") || target.includes("#") || prefetched.has(target))
      return;
    prefetched.add(target);
    router.prefetch(target);
  };

  return (
    <Link
      href={href}
      prefetch={false}
      onPointerEnter={(event) => {
        warm();
        onPointerEnter?.(event);
      }}
      onFocus={(event) => {
        warm();
        onFocus?.(event);
      }}
      onTouchStart={(event) => {
        warm();
        onTouchStart?.(event);
      }}
      {...rest}
    />
  );
}
