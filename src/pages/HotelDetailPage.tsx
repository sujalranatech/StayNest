import { useState } from "react";
import { BookingModal, type BookingTarget } from "../components/BookingModal";
import { GallerySection } from "../components/GallerySection";
import { NearbyAttractionsSection } from "../components/NearbyAttractionsSection";
import { SelectRoomModal } from "../components/SelectRoomModal";
import { useDormstelStore } from "../store/dormstelStore";

export function HotelDetailPage({ slug }: { slug?: string }) {
  const { state } = useDormstelStore();
  const hotel = (slug ? state.hotels.find((h) => h.slug === slug) : undefined) || state.hotels[0];
  const [selectOpen, setSelectOpen] = useState(false);
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  return (
    <>
      <section className="p-top-40 p-bottom-50 bg-white">
        <div className="container">
          <div className="mb-3">
            <h1 className="h1 mb-1">{hotel.name}</h1>
            <p className="text-secondary mb-0">{hotel.location}</p>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-9">
              <GallerySection
                title={hotel.name}
                images={hotel.gallery}
                bentoHeight={440}
                showMoreTile={false}
              />
            </div>

            <div className="col-12 col-lg-3">
              <div className="mb-3">
                <button
                  type="button"
                  className="btn btn-primary text-white btn-uppercase mnw-180 open-hotel-booking-modal"
                  onClick={() => setSelectOpen(true)}
                >
                  Book Now ?
                </button>
              </div>
              <div className="rounded overflow-hidden shadow-sm border">
                <iframe
                  title={`${hotel.name} Map`}
                  src={hotel.mapEmbedUrl}
                  width="100%"
                  height="420"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Amenities Mini-Cards */}
          <div className="row g-3 mt-4">
            {hotel.amenities.map((amenity) => (
              <div key={amenity} className="col-12 col-md-6 col-lg-3">
                <div className="mini-card card-hover hover-effect shadow-sm rounded">
                  <div className="d-flex align-items-center">
                    <span className="card-icon">
                      <i className="hicon hicon-mmb-account"></i>
                    </span>
                    <div className="card-content">
                      <h3 className="h5 card-title mb-0">{amenity}</h3>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* About Dormstel Vadodara */}
          <div className="row g-4 align-items-center mt-5 pt-4">
            <div className="col-12 col-lg-6">
              <h2 className="h1 mb-3">About {hotel.name}</h2>
              <p className="text-secondary mb-0">{hotel.description}</p>
            </div>
            <div className="col-12 col-lg-6">
              <img
                src={hotel.cardImage}
                alt={`About ${hotel.name}`}
                className="rounded w-100"
                style={{ maxHeight: "360px", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>

      <NearbyAttractionsSection ctaLabel="View all rooms" ctaTo="/rooms" />

      <SelectRoomModal
        open={selectOpen}
        onClose={() => setSelectOpen(false)}
        onNext={(room) => {
          setSelectOpen(false);
          setBookingTarget({
            hotelName: hotel.name,
            roomName: room.name,
            roomPrice: room.priceFormatted,
          });
        }}
      />

      <BookingModal target={bookingTarget} onClose={() => setBookingTarget(null)} />
    </>
  );
}
