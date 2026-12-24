import { useState } from "react";
import {
  HOTEL_AMENITY_OPTIONS,
  HOTEL_BATH_OPTIONS,
  HOTEL_SERVICE_OPTIONS,
  ROOM_TYPE_OPTIONS,
} from "../data/dormstelData";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";
import { AboutSection } from "../components/AboutSection";
import { FilterSidebar, type FilterState } from "../components/FilterSidebar";
import { NotableLuxuriesSection } from "../components/NotableLuxuriesSection";
import { PageBanner } from "../components/PageBanner";
import { StatsSection } from "../components/StatsSection";

const INITIAL_HOTEL_FILTERS: FilterState = {
  minBudget: 0,
  maxBudget: 100000,
  roomTypes: [],
  baths: [],
  amenities: [],
  services: [],
};

export function HotelListPage() {
  const { state } = useDormstelStore();
  const [draft, setDraft] = useState<FilterState>(INITIAL_HOTEL_FILTERS);

  return (
    <>
      <PageBanner
        image="/assets/images/banners/hotel-banner.webp"
        alt="Dormstel Hotels"
        subtitle="DORMSTEL HOTELS"
        title="Hotels"
      />
      <StatsSection />

      <section className="p-top-90 p-bottom-90 bg-gray-gradient">
        <div className="container">
          <div className="d-xl-flex align-items-xl-center pb-4">
            <div className="block-title me-auto">
              <small className="sub-title">EXPLORE DORMSTEL</small>
              <h2 className="h1 title">Hotels in Dormstel</h2>
            </div>
            <div className="extra-info mt-3">
              <strong className="text-body">+50</strong>
              <span className="text-secondary">Attractive Hotels</span>
            </div>
          </div>

          <div className="row g-4">
            <FilterSidebar
              maxBudgetLimit={100000}
              budgetStep={1000}
              draft={draft}
              onDraftChange={setDraft}
              onApply={() => {}}
              onClear={() => setDraft(INITIAL_HOTEL_FILTERS)}
              roomTypeOptions={ROOM_TYPE_OPTIONS}
              bathOptions={HOTEL_BATH_OPTIONS}
              amenityOptions={HOTEL_AMENITY_OPTIONS}
              serviceOptions={HOTEL_SERVICE_OPTIONS}
            />

            <div className="col-12 col-xxl-9 col-xl-9 col-lg-8 col-md-12">
              <div className="row g-4 hotel-sticky-grid">
                {state.hotels.map((hotel) => (
                  <div key={hotel.slug} className="col-12 col-md-6 col-xl-4">
                    <Link
                      to={`/hotels/${hotel.slug}`}
                      className="destination bottom-overlay hover-effect rounded shadow-sm"
                    >
                      <figure className="image-hover image-hover-scale image-hover-overlay mb-0">
                        <img src={hotel.cardImage} alt={hotel.name} />
                        <i className="hicon hicon-plus-thin image-hover-icon"></i>
                      </figure>
                      <div className="bottom-overlay-content destination-content">
                        <div className="destination-info">
                          <h3 className="destination-title text-white">{hotel.name}</h3>
                          <p className="small text-white-50 mb-0">{hotel.shortLocation}</p>
                        </div>
                        <span className="destination-icon">
                          <i className="hicon hicon-flights-pin"></i>
                        </span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <AboutSection />
      <NotableLuxuriesSection />
    </>
  );
}
