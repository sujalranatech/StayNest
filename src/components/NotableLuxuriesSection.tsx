import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function NotableLuxuriesSection() {
  const { state } = useDormstelStore();
  return (
    <section className="p-top-90 p-bottom-90 bg-yellow-gradient aos-init aos-animate" data-aos="fade">
      <div className="container">
        <div className="d-xl-flex align-items-xl-center mb-4">
          <div className="block-title me-auto">
            <small className="sub-title">Our Best Facilities</small>
            <h2 className="h1 title">Our Notable Luxuries</h2>
          </div>
          <div className="extra-info mt-xl-3">
            <strong>+25</strong>
            <span>Topics of interest in Dormstel</span>
          </div>
        </div>
        <ul className="tag-list tag-lg mb-0">
          {state.luxuries.map((item, idx) => (
            <li key={`${item.label}-${idx}`}>
              <Link to={item.to}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
