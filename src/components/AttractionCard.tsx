import type { AttractionData } from "../data/dormstelData";

interface AttractionCardProps {
  attraction: AttractionData;
  withShadow?: boolean;
}

export function AttractionCard({ attraction, withShadow = false }: AttractionCardProps) {
  return (
    <div
      className={`destination bottom-overlay hover-effect rounded${withShadow ? " shadow-sm" : ""}`}
    >
      <figure className="image-hover image-hover-scale image-hover-overlay mb-0">
        <img src={attraction.image} alt={attraction.name} />
      </figure>
      <div className="bottom-overlay-content destination-content">
        <div className="destination-info">
          <h3 className="destination-title text-white">{attraction.name}</h3>
        </div>
        <span className="destination-icon">
          <i className="hicon hicon-flights-pin"></i>
        </span>
      </div>
    </div>
  );
}
