import Link from "next/link";

export default function NotFound() {
  return (
    <main className="m-auto flex flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="text-muted">That restaurant or page does not exist.</p>
      <Link href="/" className="button-primary">
        See all restaurants
      </Link>
    </main>
  );
}
