import { useRef } from "react";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { AttractionCard } from "./AttractionCard";

interface NearbyAttractionsSectionProps {
  ctaLabel?: string;
  ctaTo?: string;
}

export function NearbyAttractionsSection({
  ctaLabel = "View all attractions",
  ctaTo = "/attractions",
}: NearbyAttractionsSectionProps) {
  const { state } = useDormstelStore();
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (offset: number) => {
    trackRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="p-top-90 p-bottom-90 bg-yellow-gradient aos-init aos-animate" data-aos="fade">
      <div className="container">
        <div
          className="tour-slider-1 splide splide__pagination__start w-100"
          id="splideAttractions"
          role="region"
          aria-roledescription="carousel"
        >
          <div className="d-xl-flex align-items-xl-center mb-3">
            <div className="block-title me-auto">
              <small className="sub-title">MANY TOURISTS VISIT</small>
              <h2 className="h1 title">Nearby Attractions</h2>
            </div>
            <div className="d-lg-flex align-items-lg mt-3">
              <div className="extra-info me-md-5">
                <strong>+10</strong>
                <span>Attractive destinations</span>
              </div>
              <div className="splide__arrows splide__arrows__right splide__arrows--ltr">
                <button
                  type="button"
                  className="splide__arrow splide__arrow--prev me-2"
                  aria-label="Previous slide"
                  onClick={() => scrollTrack(-340)}
                >
                  <i className="hicon hicon-edge-arrow-left"></i>
                </button>
                <button
                  type="button"
                  className="splide__arrow splide__arrow--next"
                  aria-label="Next slide"
                  onClick={() => scrollTrack(340)}
                >
                  <i className="hicon hicon-edge-arrow-right"></i>
                </button>
              </div>
            </div>
          </div>

          <div ref={trackRef} className="static-card-grid attractions-carousel-grid">
            {state.attractions.map((item, idx) => (
              <AttractionCard key={`${item.name}-${idx}`} attraction={item} />
            ))}
          </div>
        </div>
        <p className="fw-normal text-secondary text-md-end mb-0 mt-3">
          <Link to={ctaTo} className="fw-medium">
            <span>{ctaLabel}</span>
            <i className="hicon hicon-flights-one-ways ms-1"></i>
          </Link>
        </p>
      </div>
    </section>
  );
}
