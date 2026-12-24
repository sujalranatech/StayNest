import { AboutSection } from "../components/AboutSection";
import { AttractionCard } from "../components/AttractionCard";
import { NotableLuxuriesSection } from "../components/NotableLuxuriesSection";
import { PageBanner } from "../components/PageBanner";
import { StatsSection } from "../components/StatsSection";
import { useDormstelStore } from "../store/dormstelStore";

export function AttractionListPage() {
  const { state } = useDormstelStore();

  return (
    <>
      <PageBanner
        image="/assets/images/banners/attractions-banner.webp"
        alt="Dormstel Attractions"
        subtitle="DORMSTEL ATTRACTIONS"
        title="Attractions"
      />
      <StatsSection />

      <section className="p-top-90 p-bottom-90 bg-gray-gradient">
        <div className="container">
          <div className="d-xl-flex align-items-xl-center pb-4 aos-init aos-animate" data-aos="fade">
            <div className="block-title me-auto">
              <small className="sub-title">Explore Dormstel</small>
              <h2 className="h1 title">Attractive Locations</h2>
            </div>
            <div className="extra-info mt-3">
              <strong className="text-body">+50</strong>
              <span className="text-secondary">Attractive Locations</span>
            </div>
          </div>

          <div className="row g-4">
            {state.attractions.map((attraction, idx) => (
              <div key={`${attraction.name}-${idx}`} className="col-12 col-md-6 col-xl-4">
                <AttractionCard attraction={attraction} withShadow />
              </div>
            ))}
          </div>
        </div>
      </section>

      <AboutSection />
      <NotableLuxuriesSection />
    </>
  );
}
