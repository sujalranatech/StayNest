import { useEffect, useState } from "react";

interface GallerySectionProps {
  title: string;
  images: string[];
  bentoHeight?: number;
  showMoreTile?: boolean;
}

export function GallerySection({
  title,
  images,
  bentoHeight = 490,
  showMoreTile = true,
}: GallerySectionProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const mainImage =
    selectedImage && images.includes(selectedImage) ? selectedImage : images[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) => (i - 1 + images.length) % images.length);
      }
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i + 1) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, images.length]);

  const visibleThumbs = showMoreTile ? images.slice(0, 5) : images;
  const moreThumb = showMoreTile ? images[5] || images[images.length - 1] : null;

  return (
    <>
      <div className="parent" style={{ height: `${bentoHeight}px` }}>
        <div className="div1 overflow-hidden rounded">
          <img
            id="hotelMainImage"
            src={mainImage}
            alt={title}
            className="w-100 h-100"
            style={{ objectFit: "cover" }}
          />
        </div>
        <div className="div2 overflow-hidden rounded">
          <img
            src={images[1] || images[0]}
            alt={`${title} View 2`}
            className="w-100 h-100"
            style={{ objectFit: "cover" }}
          />
        </div>
        <div className="div3 overflow-hidden rounded">
          <img
            src={images[2] || images[0]}
            alt={`${title} View 3`}
            className="w-100 h-100"
            style={{ objectFit: "cover" }}
          />
        </div>
      </div>

      {showMoreTile ? (
        <div className="room-thumbs">
          {visibleThumbs.map((img, idx) => (
            <img
              key={img}
              src={img}
              alt={`View ${idx + 1}`}
              className="hotel-thumb"
              onClick={() => setSelectedImage(img)}
            />
          ))}
          {moreThumb && (
            <div
              className="room-thumb-more"
              onClick={() => {
                setLightboxIndex(0);
                setLightboxOpen(true);
              }}
            >
              <img src={moreThumb} alt="View 6" className="hotel-thumb" />
              <div className="room-thumb-more-overlay">
                <span>Show more</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="d-flex flex-wrap gap-3 mt-2">
          {visibleThumbs.map((img, idx) => (
            <img
              key={img}
              src={img}
              alt={`View ${idx + 1}`}
              className="hotel-thumb rounded"
              style={{ width: "110px", height: "80px", objectFit: "cover", cursor: "pointer" }}
              onClick={() => setSelectedImage(img)}
            />
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="room-lightbox-backdrop show"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxOpen(false);
          }}
        >
          <div className="room-lightbox-dialog" role="dialog" aria-modal="true" aria-label="Room Gallery">
            <button
              type="button"
              className="btn-close room-lightbox-close-x shadow-none"
              aria-label="Close"
              onClick={() => setLightboxOpen(false)}
            ></button>
            <div className="room-lightbox-stage">
              <img src={images[lightboxIndex]} alt={`${title} Photo`} />
              <button
                type="button"
                className="room-lightbox-arrow prev"
                aria-label="Previous photo"
                onClick={() => setLightboxIndex((i) => (i - 1 + images.length) % images.length)}
              >
                <i className="hicon hicon-edge-arrow-left"></i>
              </button>
              <button
                type="button"
                className="room-lightbox-arrow next"
                aria-label="Next photo"
                onClick={() => setLightboxIndex((i) => (i + 1) % images.length)}
              >
                <i className="hicon hicon-edge-arrow-right"></i>
              </button>
            </div>
            <div className="room-lightbox-footer">
              <button
                type="button"
                className="btn btn-primary text-white px-4"
                onClick={() => setLightboxOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
