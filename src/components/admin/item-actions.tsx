"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { updateItem } from "@/app/actions";

export function ItemActions({ id, title, published, featured, first, last }: { id: string; title: string; published: boolean; featured: boolean; first: boolean; last: boolean }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const run = (change: Parameters<typeof updateItem>[1]) => start(async () => {
    const result = await updateItem(id, change);
    setError(result.ok ? "" : result.error);
    router.refresh();
  });
  const sr = <span className="ad-sr"> {title}</span>;
  return (
    <div className="ad-item-actions">
      <button className="ad-link" disabled={busy} onClick={() => run(published ? "unpublish" : "publish")}>{published ? "Unpublish" : "Publish"}{sr}</button>
      <button className="ad-link" disabled={busy} aria-pressed={featured} onClick={() => run(featured ? "unstar" : "star")}>{featured ? "Unstar" : "Star"}{sr}</button>
      <button className="ad-link" disabled={busy || first} onClick={() => run("up")}>Up{sr}</button>
      <button className="ad-link" disabled={busy || last} onClick={() => run("down")}>Down{sr}</button>
      <button className="ad-link ad-danger" disabled={busy} onClick={() => confirm(`Delete “${title}”? This cannot be undone.`) && run("delete")}>Delete{sr}</button>
      {error && <p className="ad-error" role="alert">{error}</p>}
    </div>
  );
}
