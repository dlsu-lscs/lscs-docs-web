import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid gap-3">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p>It may have been renamed or moved. Try the search, or go back to the start.</p>
      <Link href="/" className="text-blue-text underline underline-offset-4">
        Go to the home page
      </Link>
    </div>
  );
}
