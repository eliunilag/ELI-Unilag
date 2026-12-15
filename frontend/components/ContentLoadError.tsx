"use client";

import Button from "./Button";
import Section from "./Section";

/** Shown by a route's error.tsx when published content can't be loaded. */
export default function ContentLoadError({
  title,
  onRetry,
}: {
  title: string;
  onRetry: () => void;
}) {
  return (
    <Section id="load-error" ariaLabelledBy="load-error-title">
      <div className="section__head" role="alert">
        <h1 className="display" id="load-error-title">
          {title}
        </h1>
        <p className="section__lede">We couldn&apos;t load this page just now. Please try again.</p>
      </div>
      <div className="mt-10">
        <Button variant="pink" onClick={onRetry}>
          Try again
        </Button>
      </div>
    </Section>
  );
}
