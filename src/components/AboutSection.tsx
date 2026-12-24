import { ABOUT_STRENGTHS } from "../data/dormstelData";
import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function AboutSection() {
  const { state } = useDormstelStore();
  const c = state.siteContent;
  return (
    <section
      className="p-top-90 p-bottom-90 bg-yellow-gradient aos-init aos-animate"
      id="aboutUs"
      data-aos="fade"
    >
      <div className="container">
        <div className="row g-0">
          <div className="col-12 col-xl-6 order-1 order-xl-0">
            <div className="pe-xl-5">
              <div className="image-info image-info-right image-info-vertical">
                <div className="vertical-title">
                  <small className="ls-2">
                    <strong className="text-primary fw-semibold">{c.aboutSince}</strong> -{" "}
                    <strong className="text-body fw-semibold">{c.aboutExperience}</strong> OF EXPERIENCE
                  </small>
                </div>
                <div className="image-center">
                  <img
                    src="/assets/images/about/about.webp"
                    className="rounded w-100"
                    alt="Dormstel Rooms Booking"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="col-12 col-xl-6 order-0 order-xl-1" style={{ margin: "auto" }}>
            <div className="mb-5 mb-xl-0">
              <div className="block-title">
                <small className="sub-title">{c.aboutSubtitle}</small>
                <h2 className="h1 title">{c.aboutTitle}</h2>
              </div>
              <p className="text-secondary mt-3">{c.aboutDescription}</p>
              <ul className="strength-list row g-0 pt-2">
                {ABOUT_STRENGTHS.map((item) => (
                  <li key={item.title} className="col-12 col-md-6">
                    <div className="strength-item">
                      <span className="strength-icon">
                        <i className={item.icon}></i>
                      </span>
                      <strong className="strength-title">{item.title}</strong>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="pt-3">
                <Link to="/hotels" className="btn btn-primary btn-uppercase mnw-180 text-dark">
                  <span>READ MORE</span>
                  <i className="hicon hicon-flights-one-ways ms-1"></i>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
