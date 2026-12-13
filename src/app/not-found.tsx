import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3">The page you are looking for does not exist or has moved.</p>
      <Link href="/" className="mt-6 inline-block font-semibold text-brand-700 underline">Go to the home page</Link>
    </main>
  );
}
