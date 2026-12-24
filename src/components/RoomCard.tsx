import type { RoomData } from "../data/dormstelData";
import { Link } from "../router";

interface RoomCardProps {
  room: RoomData;
  showDetails?: boolean;
}

export function RoomCard({ room, showDetails = false }: RoomCardProps) {
  const detailPath = `/rooms/${room.slug}`;

  return (
    <div className="tour-item rounded shadow-sm hover-effect">
      <div className="tour-img">
        <Link to={detailPath}>
          <figure className="image-hover image-hover-overlay mb-0">
            <img src={room.cardImage} alt={room.name} />
          </figure>
        </Link>
      </div>
      <div className="tour-content">
        <h3 className="tour-title">
          <Link to={detailPath} className="text-decoration-none">
            {room.name}
          </Link>
        </h3>
        <div className="tour-info">
          <div className="tour-itinerary">
            <span>
              <i className="hicon hicon-room-service"></i>24 Hour Service
            </span>
            <span>
              <i className="hicon hicon-wifi"></i>Free Wifi
            </span>
            <span>
              <i className="hicon hicon-air-conditioning"></i>Air Conditioning
            </span>
            {showDetails ? (
              <span>
                {room.beds} &bull; {room.bathsLabel} &bull; {room.priceDisplay}
              </span>
            ) : (
              <span>other 5+ services</span>
            )}
          </div>
        </div>
        {showDetails && (
          <p className="small text-secondary mb-3">{room.shortDescription}</p>
        )}
        <div className="tour-booking mt-auto">
          <Link
            to={detailPath}
            className="btn btn-primary text-dark btn-uppercase w-100"
          >
            BOOK NOW <i className="hicon hicon-flights-one-ways ms-1"></i>
          </Link>
        </div>
      </div>
    </div>
  );
}
