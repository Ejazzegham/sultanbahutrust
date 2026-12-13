"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main id="main" role="alert" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3">We could not load this page. Please try again.</p>
      <button type="button" onClick={reset} className="mt-6 rounded-full bg-brand-800 px-5 py-2 font-semibold text-white">Try again</button>
    </main>
  );
}
