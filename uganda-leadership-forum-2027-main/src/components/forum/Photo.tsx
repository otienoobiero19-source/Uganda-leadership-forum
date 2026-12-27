import { useEffect, useRef, useState } from "react";
import { LOGO_SRC } from "@/lib/photos";
import { cn } from "@/lib/utils";

/** An image that quietly disappears when its file has not been added yet. */
function OptionalImg({
  src,
  alt,
  priority = false,
  className,
}: {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return null;
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

const PLACEHOLDERS = ["ph-0", "ph-1", "ph-2", "ph-3", "ph-4"] as const;

/** One crossfading slide: gradient placeholder with the real photo on top once it exists. */
export function PhotoSlide({
  src,
  slot,
  active,
  priority = false,
  zoom = false,
}: {
  src: string;
  slot: number;
  active: boolean;
  priority?: boolean;
  zoom?: boolean;
}) {
  return (
    <div className="slide absolute inset-0 overflow-hidden" data-active={active} aria-hidden="true">
      <div className={cn("absolute inset-0", PLACEHOLDERS[slot % PLACEHOLDERS.length], zoom && "kenburns")}>
        <OptionalImg
          src={src}
          alt=""
          priority={priority}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

/** The Students For Liberty Africa logo: emblem and wordmark on a see-through background. */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={LOGO_SRC}
      alt="Students For Liberty Africa"
      width={900}
      height={180}
      decoding="async"
      className={cn("block w-auto shrink-0", className)}
    />
  );
}
