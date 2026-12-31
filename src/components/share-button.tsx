"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

/** Uses the phone's share sheet where there is one, otherwise copies the link. */
export function ShareButton({ name }: { name: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    // Leave out the visitor's own search filters.
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) {
        await navigator.share({ title: name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Could not share. Copy the link from the address bar.");
    }
  }

  return (
    <div>
      <button type="button" onClick={share} className="button-outline w-full">
        <Share2 aria-hidden="true" className="size-5" />
        Share Restaurant
      </button>
      <p role="status" className="text-center text-sm text-muted">
        {message}
      </p>
    </div>
  );
}
