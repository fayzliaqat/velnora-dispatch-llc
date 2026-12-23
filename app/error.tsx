"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="wrap inside">
      <h1>Page unavailable</h1>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
