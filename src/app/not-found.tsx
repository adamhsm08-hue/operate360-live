import Link from "next/link";

export default function NotFound() {
  return (
    <main className="panel">
      <h1>Not found</h1>
      <p>That job or page is not on this tenant board.</p>
      <Link className="btn btn-hivis" href="/">
        Back to board
      </Link>
    </main>
  );
}
