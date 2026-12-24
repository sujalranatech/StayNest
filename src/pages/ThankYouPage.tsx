import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function ThankYouPage() {
  const { search } = useRouter();
  const { state } = useDormstelStore();
  const params = new URLSearchParams(search);
  const room = params.get("room");
  const ref = params.get("ref");
  const saved = ref ? state.reservations.find((r) => r.ref === ref) : undefined;

  return (
    <section className="p-top-90 p-bottom-90 bg-yellow-gradient">
      <div className="container">
        <div
          className="bg-white rounded shadow-sm p-5 text-center mx-auto"
          style={{ maxWidth: "640px" }}
        >
          <div className="mb-3">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle"
              style={{
                width: "64px",
                height: "64px",
                background: "#f6c100",
                color: "#463705",
                fontSize: "2rem",
              }}
            >
              <i className="hicon hicon-right-tick"></i>
            </span>
          </div>
          <h1 className="h2 mb-3">Thank You for Your Booking Inquiry!</h1>
          <p className="text-secondary mb-4" id="thankyouRoomMsg">
            {room
              ? `We have received your booking inquiry for ${room}${ref ? ` (Ref: ${ref})` : ""}. Our reservations team will contact you shortly to confirm availability.`
              : "We have received your room booking request. Our reservations team will contact you shortly to confirm availability."}
          </p>
          {saved && (
            <div className="alert alert-light border text-start small mb-4">
              <div><strong>Booking Ref:</strong> {saved.ref}</div>
              <div><strong>Check-in:</strong> {saved.checkIn} &rarr; <strong>Check-out:</strong> {saved.checkOut} ({saved.nights} nights)</div>
              <div><strong>Estimated Total:</strong> &#8377;{saved.total.toLocaleString("en-IN")}</div>
              <div><strong>Status:</strong> {saved.status}</div>
            </div>
          )}
          <div className="d-flex flex-wrap gap-3 justify-content-center">
            <Link to="/rooms" className="btn btn-primary text-dark btn-uppercase mnw-180">
              Browse Rooms
            </Link>
            <Link to="/admin/reservations" className="btn btn-outline-primary btn-uppercase mnw-180">
              View in Admin Panel
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
