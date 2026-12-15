import Section from "./Section";

/** Shown by a route's loading.tsx while published content loads. */
export default function ContentLoading({ title }: { title: string }) {
  return (
    <Section id="loading" ariaLabelledBy="loading-title">
      <div className="section__head">
        <h1 className="display" id="loading-title">
          {title}
        </h1>
        <p className="section__lede" role="status">
          Loading…
        </p>
      </div>
    </Section>
  );
}
