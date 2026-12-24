import { useState } from "react";
import {
  ROOM_AMENITY_OPTIONS,
  ROOM_BATH_OPTIONS,
  ROOM_SERVICE_OPTIONS,
  ROOM_TYPE_OPTIONS,
} from "../data/dormstelData";
import { useDormstelStore } from "../store/dormstelStore";
import { AboutSection } from "../components/AboutSection";
import { FilterSidebar, type FilterState } from "../components/FilterSidebar";
import { NotableLuxuriesSection } from "../components/NotableLuxuriesSection";
import { PageBanner } from "../components/PageBanner";
import { RoomCard } from "../components/RoomCard";
import { StatsSection } from "../components/StatsSection";

const INITIAL_ROOM_FILTERS: FilterState = {
  minBudget: 0,
  maxBudget: 5000,
  roomTypes: [],
  baths: [],
  amenities: [],
  services: [],
};

export function RoomListPage() {
  const { state } = useDormstelStore();
  const [draft, setDraft] = useState<FilterState>(INITIAL_ROOM_FILTERS);
  const [applied, setApplied] = useState<FilterState>(INITIAL_ROOM_FILTERS);

  const filteredRooms = state.rooms.filter((room) => {
    const typeMatch = applied.roomTypes.length === 0 || applied.roomTypes.includes(room.slug);
    const bathMatch =
      applied.baths.length === 0 || applied.baths.includes(String(room.baths));
    const priceMatch = room.price >= applied.minBudget && room.price <= applied.maxBudget;
    const amenityMatch = applied.amenities.every((am) => room.filterAmenities.includes(am));
    const serviceMatch = applied.services.every((sv) => room.filterServices.includes(sv));
    return typeMatch && bathMatch && priceMatch && amenityMatch && serviceMatch;
  });

  return (
    <>
      <PageBanner
        image="/assets/images/banners/dorm-banner.webp"
        alt="Dormstel Rooms"
        subtitle="DORMSTEL ROOMS"
        title="Rooms"
      />
      <StatsSection />

      <section className="p-top-90 p-bottom-90 bg-gray-gradient" id="roomsInDormstel">
        <div className="container">
          <div className="d-xl-flex align-items-xl-center pb-4 aos-init aos-animate" data-aos="fade">
            <div className="block-title me-auto">
              <small className="sub-title">Explore Dormstel</small>
              <h2 className="h1 title">Rooms in Dormstel</h2>
            </div>
          </div>

          <div className="row g-4">
            <FilterSidebar
              maxBudgetLimit={5000}
              budgetStep={100}
              draft={draft}
              onDraftChange={setDraft}
              onApply={() => setApplied(draft)}
              onClear={() => {
                setDraft(INITIAL_ROOM_FILTERS);
                setApplied(INITIAL_ROOM_FILTERS);
              }}
              roomTypeOptions={ROOM_TYPE_OPTIONS}
              bathOptions={ROOM_BATH_OPTIONS}
              amenityOptions={ROOM_AMENITY_OPTIONS}
              serviceOptions={ROOM_SERVICE_OPTIONS}
            />

            <div className="col-12 col-xxl-9 col-xl-9 col-lg-8 col-md-12">
              <div className="row g-4">
                {filteredRooms.map((room) => (
                  <div key={room.slug} className="col-12 col-md-6 room-card-col" id={room.slug}>
                    <RoomCard room={room} showDetails />
                  </div>
                ))}
              </div>

              {filteredRooms.length === 0 && (
                <div id="noRoomsMessage" className="alert alert-warning mt-4">
                  No rooms match your selected filters. Click <strong>Clear All</strong> to view all
                  rooms.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <AboutSection />
      <NotableLuxuriesSection />
    </>
  );
}
