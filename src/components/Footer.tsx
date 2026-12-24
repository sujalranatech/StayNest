import { Link } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function Footer() {
  const { state } = useDormstelStore();
  return (
    <footer className="footer aos-init aos-animate" data-aos="fade">
      <div className="footer-top">
        <div className="container">
          <div className="row">
            <div className="col-12 col-xl-5 col-md-6">
              <div className="footer-widget">
                <Link to="/" className="brand-img">
                  <img
                    alt="Dormstel Footer Logo"
                    width={200}
                    height={99}
                    className="me-4"
                    src="/assets/images/footer-logo.webp"
                  />
                </Link>
                <p className="brand-desc">
                  <em style={{ color: "white", fontSize: "17px" }}>
                    {state.siteContent.footerAddress}
                  </em>
                </p>
                <ul className="social-list">
                  <li className="social-item">
                    <a href="#" aria-label="Facebook">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                        <path d="M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3"></path>
                      </svg>
                    </a>
                  </li>
                  <li className="social-item">
                    <a href="#" aria-label="X">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                        <path d="M4 4l11.733 16h4.267l-11.733 -16z"></path>
                        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"></path>
                      </svg>
                    </a>
                  </li>
                  <li className="social-item">
                    <a href="#" aria-label="YouTube">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        strokeWidth="1.75"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                        <path d="M3 5m0 4a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v6a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4z"></path>
                        <path d="M10 9l5 3l-5 3z"></path>
                      </svg>
                    </a>
                  </li>
                  <li className="social-item">
                    <a href="#" aria-label="Pinterest">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        strokeWidth="1.75"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                        <path d="M8 20l4 -9"></path>
                        <path d="M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75 -1.554 3.75 -4a5 5 0 1 0 -9.7 1.7"></path>
                        <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"></path>
                      </svg>
                    </a>
                  </li>
                  <li className="social-item">
                    <a
                      href="https://www.instagram.com/dormstel/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Instagram"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        strokeWidth="1.75"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
                        <rect x="4" y="4" width="16" height="16" rx="4"></rect>
                        <circle cx="12" cy="12" r="3"></circle>
                        <path d="M16.5 7.5l.01 0"></path>
                      </svg>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            <div className="col-12 col-xl-7 col-md-6">
              <div className="row">
                <div className="footer-widget">
                  <h2 className="h4 pb-3">Useful Links</h2>
                  <div className="row">
                    <div className="col-lg-4 col-12">
                      <ul className="footer-link">
                        <li className="link-item">
                          <Link to="/#aboutUs">About Dormstel</Link>
                        </li>
                        <li className="link-item">
                          <a href="#">Guest Policy</a>
                        </li>
                        <li className="link-item">
                          <a href="#">Privacy Policy</a>
                        </li>
                      </ul>
                    </div>
                    <div className="col-lg-4 col-12">
                      <ul className="footer-link">
                        <li className="link-item">
                          <Link to="/attractions">Our Locations</Link>
                        </li>
                        <li className="link-item">
                          <Link to="/hotels">Our Hotels</Link>
                        </li>
                        <li className="link-item">
                          <Link to="/rooms">Rooms Types</Link>
                        </li>
                      </ul>
                    </div>
                    <div className="col-lg-4 col-12">
                      <ul className="footer-link">
                        <li className="link-item">
                          <Link to="/admin">Admin Panel</Link>
                        </li>
                        <li className="link-item">
                          <Link to="/#ourFacilities">What We Provide</Link>
                        </li>
                        <li className="link-item">
                          <Link to="/rooms#roomsInDormstel">Book Now</Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <div className="row">
            <div className="col-12 col-md-6">
              <p className="mb-lg-0">
                &copy; 2025 <Link to="/">Dormstel</Link>. All rights reserved.
              </p>
            </div>
            <div className="col-12 col-md-6">
              <div className="text-start text-md-end">
                <p className="mb-lg-0">
                  Designed &amp; Developed By :{" "}
                  <a href="https://www.barodaweb.com" target="_blank" rel="noopener noreferrer">
                    Barodaweb : The e-Catalogue Designer
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
