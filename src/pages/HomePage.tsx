import { useRef } from "react";
import { EXPLORE_STAY_CARDS } from "../data/dormstelData";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { AboutSection } from "../components/AboutSection";
import { HeroCarousel } from "../components/HeroCarousel";
import { NearbyAttractionsSection } from "../components/NearbyAttractionsSection";
import { NotableLuxuriesSection } from "../components/NotableLuxuriesSection";
import { RoomCard } from "../components/RoomCard";
import { StatsSection } from "../components/StatsSection";

export function HomePage() {
  const { state } = useDormstelStore();
  const roomsTrackRef = useRef<HTMLDivElement>(null);

  const scrollRooms = (offset: number) => {
    roomsTrackRef.current?.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <>
      <HeroCarousel />
      <StatsSection />

      {/* Top Dormstel Rooms */}
      <section className="p-top-70 p-bottom-70 bg-yellow-gradient aos-init aos-animate" data-aos="fade">
        <div className="container">
          <div
            className="tour-slider-1 splide splide__pagination__start w-100"
            id="splideRooms"
            role="region"
            aria-roledescription="carousel"
          >
            <div className="d-xl-flex align-items-xl-center mb-3">
              <div className="block-title me-auto">
                <small className="sub-title">MANY PEOPLE&apos;S CHOOSE</small>
                <h2 className="h1 title">Top Dormstel Rooms</h2>
              </div>
              <div className="d-lg-flex align-items-lg mt-3">
                <div className="extra-info me-md-5">
                  <strong>+10K</strong>
                  <span>People have chosen these stays</span>
                </div>
                <div className="splide__arrows splide__arrows__right splide__arrows--ltr">
                  <button
                    type="button"
                    className="splide__arrow splide__arrow--prev me-2"
                    aria-label="Previous slide"
                    onClick={() => scrollRooms(-340)}
                  >
                    <i className="hicon hicon-edge-arrow-left"></i>
                  </button>
                  <button
                    type="button"
                    className="splide__arrow splide__arrow--next"
                    aria-label="Next slide"
                    onClick={() => scrollRooms(340)}
                  >
                    <i className="hicon hicon-edge-arrow-right"></i>
                  </button>
                </div>
              </div>
            </div>

            <div ref={roomsTrackRef} className="static-card-grid rooms-carousel-grid">
              {state.rooms.map((room) => (
                <RoomCard key={room.slug} room={room} />
              ))}
            </div>
          </div>
          <p className="fw-normal text-secondary text-md-end mb-0 mt-3">
            <Link to="/rooms" className="fw-medium">
              <span>View all rooms</span>
              <i className="hicon hicon-flights-one-ways ms-1"></i>
            </Link>
          </p>
        </div>
      </section>

      {/* Our Facilities */}
      <section className="p-top-90 p-bottom-90 bg-yellow-gradient" id="ourFacilities">
        <div className="container">
          <div className="d-xl-flex align-items-xl-center pb-4">
            <div className="block-title me-auto">
              <small className="sub-title">What We Offer</small>
              <h2 className="h1 title">Our Facilities</h2>
            </div>
            <div className="fw-normal text-secondary mt-3">
              You need{" "}
              <a href="tel:+919712925916">
                <abbr title="Call Dormstel" className="fw-semibold">
                  help
                </abbr>
              </a>
              ?
            </div>
          </div>
          <div className="row g-3">
            {state.facilities.map((fac, idx) => (
              <div key={`${fac.title}-${idx}`} className="col-12 col-xxl-3 col-xl-4 col-md-6">
                <div className="mini-card card-hover hover-effect shadow-sm rounded">
                  <div className="d-flex align-items-center">
                    <span className="card-icon">
                      <i className={fac.icon}></i>
                    </span>
                    <div className="card-content">
                      <h3 className="h5 card-title">{fac.title}</h3>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <NearbyAttractionsSection ctaLabel="View all attractions" ctaTo="/attractions" />

      {/* Explore Your Stay */}
      <section className="p-top-90 p-bottom-90 bg-yellow-gradient aos-init aos-animate" data-aos="fade">
        <div className="container">
          <div className="row g-3 g-xl-4">
            <div className="col-12 col-xl-3 col-md-6">
              <div className="info-card shadow-sm rounded h-100 active">
                <div className="block-title">
                  <small className="sub-title card-title">FLEXIBLE STAYS</small>
                  <h2 className="h1 title card-title lh-xs">Explore your stay</h2>
                </div>
                <p className="card-desc">
                  Explore Dormstel your way with incredible stays and captivating experiences.
                </p>
                <div className="card-desc mt-3">
                  You need{" "}
                  <a href="tel:+919712925916" className="link-light">
                    <abbr title="Call Dormstel" className="fw-semibold">
                      advice
                    </abbr>
                  </a>
                  ?
                </div>
              </div>
            </div>
            {EXPLORE_STAY_CARDS.map((card) => (
              <div key={card.title} className="col-12 col-xl-3 col-md-6">
                <div className="info-card shadow-sm rounded h-100">
                  <span className="card-icon">
                    <i className="hicon hicon-mmb-refer-a-friend"></i>
                  </span>
                  <h3 className="h4 card-title">{card.title}</h3>
                  <p className="card-desc">{card.desc}</p>
                  <Link to="/rooms" className="card-link">
                    VIEW ROOMS <i className="hicon hicon-flights-one-ways"></i>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AboutSection />
      <NotableLuxuriesSection />
    </>
  );
}
