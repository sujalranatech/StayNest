import { useEffect, useState } from "react";
import { type RoomData } from "../data/dormstelData";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

interface SelectRoomModalProps {
  open: boolean;
  onClose: () => void;
  onNext: (room: RoomData) => void;
}

export function SelectRoomModal({ open, onClose, onNext }: SelectRoomModalProps) {
  const { state } = useDormstelStore();
  const rooms = state.rooms;
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="booking-modal-backdrop show"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="booking-modal-dialog select-room-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="selectRoomTitle"
      >
        <div className="booking-modal-header">
          <h4 className="mb-0" id="selectRoomTitle">
            Select a Room
          </h4>
          <button
            type="button"
            className="btn-close shadow-none"
            aria-label="Close"
            onClick={onClose}
          ></button>
        </div>
        <div className="booking-modal-body">
          <label className="mb-3">
            Choose Your Room <span className="req">*</span>
          </label>
          <div className="row g-3">
            {rooms.map((room, idx) => {
              const selected = idx === selectedIndex;
              return (
                <div key={room.slug} className="col-12 col-md-4">
                  <div
                    className={`select-room-card${selected ? " selected" : ""}`}
                    onClick={() => setSelectedIndex(idx)}
                  >
                    <div className="select-room-card-img">
                      <img src={room.cardImage} alt={room.name} />
                      <Link
                        to={`/rooms/${room.slug}`}
                        className="select-room-eye"
                        title={`View ${room.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onClose();
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z" />
                          <circle cx="12" cy="12" r="2" />
                        </svg>
                      </Link>
                    </div>
                    <div className="select-room-card-body">
                      <input
                        type="radio"
                        name="selectedHotelRoom"
                        className="select-room-radio"
                        checked={selected}
                        onChange={() => setSelectedIndex(idx)}
                      />
                      <div>
                        <div className="fw-medium">{room.name}</div>
                        <div className="small text-secondary mt-1">
                          <i className="hicon hicon-bed me-1"></i>
                          {room.beds} &nbsp; <i className="hicon hicon-bathtub me-1"></i>
                          {room.bathsLabel}
                        </div>
                        <div className="select-room-price">
                          Starting from {room.priceFormatted}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="booking-modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary text-white"
              onClick={() => onNext(rooms[selectedIndex])}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
