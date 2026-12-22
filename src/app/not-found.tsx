import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold text-navy">Page not found</h1>
      <p className="mt-3 text-olive">
        That duty station or page is not on the scoreboard.
      </p>
      <Link href="/" className="mt-6 inline-block text-navy underline">
        Back to all stations
      </Link>
    </main>
  );
}
