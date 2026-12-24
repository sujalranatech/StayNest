import { useEffect, useState } from "react";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function HeroCarousel() {
  const { state } = useDormstelStore();
  const slides = state.heroSlides;
  const [current, setCurrent] = useState(0);
  const activeSlideIndex = current >= slides.length ? 0 : current;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="hero-static-wrapper">
      {slides.map((slide, idx) => {
        const active = idx === activeSlideIndex;
        return (
          <div
            key={slide.id}
            className={`hero-static-slide${active ? " is-active" : ""}`}
            style={{ display: active ? "block" : "none" }}
          >
            <img src={slide.image} alt={slide.alt} />
            <div className="hero-static-overlay">
              <div className="container">
                <p className="fs-5 mb-2">{slide.subtitle}</p>
                <h1>{slide.title}</h1>
                <Link to={slide.ctaTo} className="btn btn-outline-light btn-uppercase mnw-180">
                  {slide.ctaLabel} <i className="hicon hicon-flights-one-ways ms-1"></i>
                </Link>
              </div>
            </div>
          </div>
        );
      })}
      <div className="hero-dots" role="tablist" aria-label="Hero slides">
        {slides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            className={`hero-dot${idx === activeSlideIndex ? " active" : ""}`}
            aria-label={`Slide ${idx + 1}`}
            aria-pressed={idx === activeSlideIndex}
            onClick={() => setCurrent(idx)}
          ></button>
        ))}
      </div>
    </div>
  );
}
