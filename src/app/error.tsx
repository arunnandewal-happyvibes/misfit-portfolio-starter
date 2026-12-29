"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="ad-center"><h1>Something went wrong</h1><p>If this is your site, check that the database is connected in Vercel. The Logs tab shows the details.</p><p><button className="ad-button" onClick={reset}>Try again</button></p></main>;
}
