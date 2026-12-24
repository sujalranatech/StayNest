import { useState } from "react";
import { type RoomData } from "../data/dormstelData";
import { useDormstelStore } from "../store/dormstelStore";
import { BookingModal, type BookingTarget } from "../components/BookingModal";
import { GallerySection } from "../components/GallerySection";
import { NearbyAttractionsSection } from "../components/NearbyAttractionsSection";

interface RoomDetailPageProps {
  slug: RoomData["slug"];
}

export function RoomDetailPage({ slug }: RoomDetailPageProps) {
  const { state } = useDormstelStore();
  const room = state.rooms.find((r) => r.slug === slug) || state.rooms[0];
  const [bookingTarget, setBookingTarget] = useState<BookingTarget | null>(null);

  return (
    <>
      <section className="p-top-40 p-bottom-50 bg-white">
        <div className="container">
          <div className="mb-3">
            <h1 className="h1 mb-1">{room.hotelName}</h1>
            <p className="text-secondary mb-2">{room.location}</p>
            <h2 className="h3 mb-0">{room.name}</h2>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-9">
              <GallerySection
                title={room.name}
                images={room.gallery}
                bentoHeight={490}
                showMoreTile
              />
            </div>

            <div className="col-12 col-lg-3">
              <div className="text-center mb-3">
                <button
                  type="button"
                  className="btn btn-primary text-white btn-uppercase mnw-180 open-booking-modal"
                  onClick={() =>
                    setBookingTarget({
                      hotelName: room.hotelName,
                      roomName: room.name,
                      roomPrice: room.priceFormatted,
                    })
                  }
                >
                  Book Now ?
                </button>
              </div>
              <div
                className="border border-secondary-subtle rounded p-2 text-center mb-3"
                style={{ fontSize: "1rem" }}
              >
                <div className="d-flex justify-content-center gap-3 mb-1">
                  <span>
                    <i className="hicon hicon-bed me-1"></i>
                    {room.beds}
                  </span>
                  <span>
                    <i className="hicon hicon-bathtub me-1"></i>
                    {room.baths} Baths
                  </span>
                </div>
                <div>Starting from {room.priceFormatted}</div>
              </div>
              <div className="rounded overflow-hidden shadow-sm border">
                <iframe
                  title={`${room.hotelName} Map`}
                  src={room.mapEmbedUrl}
                  width="100%"
                  height="360"
                  style={{ border: 0, display: "block" }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
          </div>

          <div className="mt-4">
            <h4>Room Description</h4>
            <p className="mb-0">{room.description}</p>
          </div>

          <div className="row g-3 justify-content-center mt-4">
            {room.amenities.map((amenity) => (
              <div key={amenity} className="col-12 col-md-6 col-lg-3">
                <div className="mini-card card-hover hover-effect shadow-sm rounded">
                  <div className="card-content">
                    <h3 className="h5 card-title mb-0">{amenity}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <NearbyAttractionsSection ctaLabel="View all rooms" ctaTo="/rooms" />

      <BookingModal target={bookingTarget} onClose={() => setBookingTarget(null)} />
    </>
  );
}
