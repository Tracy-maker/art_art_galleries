import Link from "next/link";
export default function NotFound() {
  return <section className="salon-page salon-lead">
    <p className="salon-kicker">August Gao Art Salon</p>
    <h1>Page not found</h1>
    <p>The artwork or page you’re looking for is no longer here.</p>
    <Link href="/galleries" className="salon-text-link">Browse the current collection →</Link>
  </section>;
}
