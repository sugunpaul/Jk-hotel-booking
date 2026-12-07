"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, MessageSquareQuote, Quote, Star } from "lucide-react";
import { LISTING_RATING, guestReviews } from "@/lib/guest-reviews";

function Stars({ value, label }: { value: number; label?: string }) {
  return (
    <span className="stars" role="img" aria-label={label ?? `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <span key={n} className="star">
            <Star aria-hidden="true" />
            <span className="star-fill" style={{ width: `${fill * 100}%` }}><Star aria-hidden="true" /></span>
          </span>
        );
      })}
    </span>
  );
}

export function GuestReviews() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    // Arrow state follows the track's scroll position and size (an external system).
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    el.addEventListener("scroll", updateArrows, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", updateArrows);
    };
  }, [updateArrows]);

  function scrollByCard(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".review-card");
    const step = card ? card.offsetWidth + 18 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  const { score, count, source, url } = LISTING_RATING;

  return (
    <section className="section reviews-section" aria-labelledby="reviews-title">
      <div className="section-heading reviews-heading">
        <div>
          <p className="eyebrow dark-eyebrow"><span /> LISTING RATING</p>
          <h2 id="reviews-title">What guests say</h2>
        </div>
        <div className="reviews-nav">
          <button type="button" onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label="Previous reviews"><ArrowLeft /></button>
          <button type="button" onClick={() => scrollByCard(1)} disabled={!canNext} aria-label="Next reviews"><ArrowRight /></button>
        </div>
      </div>

      <div className="reviews-track" ref={trackRef} role="region" aria-label="Guest ratings and reviews" tabIndex={0}>
        <article className="review-card review-summary">
          <span className="service-label">OVERALL RATING</span>
          <div className="review-score">{score}<span>/5</span></div>
          <Stars value={score} label={`Rated ${score} out of 5`} />
          <p>Based on {count} guest ratings on {source}.</p>
          <a className="text-link light-link" href={url} target="_blank" rel="noreferrer">See the original listing <ArrowUpRight /></a>
        </article>

        {guestReviews.map((review) => (
          <article className="review-card" key={`${review.name}-${review.date}`}>
            <Quote className="review-quote" aria-hidden="true" />
            <Stars value={review.rating} />
            <blockquote>{review.text}</blockquote>
            <footer>
              <span className="review-avatar" aria-hidden="true">{review.name.charAt(0).toUpperCase()}</span>
              <span><strong>{review.name}</strong><small>{review.date} · via {review.source}</small></span>
            </footer>
          </article>
        ))}

        <article className="review-card review-cta">
          <span className="review-cta-icon" aria-hidden="true"><MessageSquareQuote /></span>
          <h3>{guestReviews.length ? "Read every review" : "Read guest reviews"}</h3>
          <p>{guestReviews.length ? `All ${count} ratings are on the public ${source} listing.` : `Guest reviews for JK Residency are on the public ${source} listing.`}</p>
          <a className="text-link" href={url} target="_blank" rel="noreferrer">Open {source} <ArrowUpRight /></a>
        </article>
      </div>
    </section>
  );
}
