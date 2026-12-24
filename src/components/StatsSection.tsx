import { useDormstelStore } from "../store/dormstelStore";

export function StatsSection() {
  const { state } = useDormstelStore();
  return (
    <section className="pt-4 pb-0 aos-init aos-animate" data-aos="fade">
      <div className="container">
        <ul className="stats-list row g-0 justify-content-center">
          {state.stats.map((item, idx) => (
            <li
              key={`${item.desc}-${idx}`}
              className="col-12 col-md-4 d-flex justify-content-center align-items-center"
            >
              <div className="stats-item">
                <h3 className="h1 stats-number">{item.number}</h3>
                <p className="stats-desc" style={{ lineHeight: "25px" }}>
                  {item.desc}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
