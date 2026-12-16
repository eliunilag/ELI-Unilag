"use client";

import ContentLoadError from "@/components/ContentLoadError";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ContentLoadError title="Latest updates" onRetry={reset} />;
}
