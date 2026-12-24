import { useEffect, useState } from "react";
import { Link, useRouter } from "../router";
import { useDormstelStore } from "../store/dormstelStore";

export function Header() {
  const { pathname } = useRouter();
  const { state } = useDormstelStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isHome = pathname === "/" || pathname === "/index.html";
  const isHotels = pathname.startsWith("/hotels") || pathname.includes("hotel-");
  const isRooms = pathname.startsWith("/rooms") || pathname.includes("room-");
  const isAttractions = pathname.startsWith("/attractions") || pathname.includes("attraction-");

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="header-topbar">
        <div className="container">
          <div className="row g-0">
            <div className="col-12 col-xl-8 col-md-10">
              <div className="d-flex align-items-center">
                <a href={`tel:${state.siteContent.phone.split("|")[0].replace(/\s+/g, "")}`} style={{ textDecoration: "none" }}>
                  <i className="hicon hicon-telephone me-1"></i>
                  <span>{state.siteContent.phone}</span>
                </a>
                <span className="vr bg-white d-none d-md-inline ms-3 me-3"></span>
                <a
                  href={`mailto:${state.siteContent.email}`}
                  className="d-none d-md-inline"
                  style={{ textDecoration: "none" }}
                >
                  <i className="hicon hicon-email-envelope me-1"></i>
                  <span>{state.siteContent.email}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <header className="header-navbar">
        <nav className="navbar navbar-expand-xl">
          <div className="container">
            <button
              className="navbar-toggler me-3"
              type="button"
              aria-controls="offcanvasNavbar"
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <i className="hicon hicon-bold hicon-hamburger-menu"></i>
            </button>
            <Link className="navbar-brand" to="/" onClick={closeMenu}>
              <img
                alt="Dormstel Logo"
                width={145}
                height={40}
                style={{ width: "auto" }}
                src="/assets/images/logo.webp"
              />
            </Link>
            <div
              className={`offcanvas offcanvas-navbar offcanvas-start border-end-0${menuOpen ? " show" : ""}`}
              tabIndex={-1}
              id="offcanvasNavbar"
              style={{
                backgroundColor: "white",
                visibility: menuOpen ? "visible" : undefined,
              }}
            >
              <div className="offcanvas-header border-bottom p-4 p-xl-0">
                <Link className="d-inline-block" to="/" onClick={closeMenu}>
                  <img
                    alt="Dormstel Logo"
                    width={145}
                    height={40}
                    style={{ width: "auto" }}
                    src="/assets/images/logo.webp"
                  />
                </Link>
                <button
                  type="button"
                  className="btn-close shadow-none"
                  aria-label="Close"
                  onClick={closeMenu}
                ></button>
              </div>
              <div className="offcanvas-body p-4 p-xl-0 pt-3 pb-3">
                <ul className="navbar-nav">
                  <li className="nav-item">
                    <Link
                      className={`nav-link${isHome ? " active" : ""}`}
                      to="/"
                      onClick={closeMenu}
                    >
                      <span>Home</span>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link${isHotels ? " active" : ""}`}
                      to="/hotels"
                      onClick={closeMenu}
                    >
                      <span>Our Hotels</span>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link${isRooms ? " active" : ""}`}
                      to="/rooms"
                      onClick={closeMenu}
                    >
                      <span>Our Rooms</span>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className={`nav-link${isAttractions ? " active" : ""}`}
                      to="/attractions"
                      onClick={closeMenu}
                    >
                      <span>Our Attractions</span>
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className="nav-link"
                      to="/#ourFacilities"
                      onClick={closeMenu}
                    >
                      <span>What We Provide</span>
                    </Link>
                  </li>
                </ul>
                <div className="d-flex align-items-center ms-auto gap-2">
                  <Link
                    to="/admin"
                    className="btn btn-outline-primary btn-uppercase me-2"
                    onClick={closeMenu}
                  >
                    <span>Admin Panel</span>
                  </Link>
                  <Link
                    to="/rooms#roomsInDormstel"
                    className="btn btn-primary text-dark btn-uppercase mnw-180 me-4"
                    onClick={closeMenu}
                  >
                    <span>Book Now ?</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {menuOpen && (
        <div
          className="offcanvas-backdrop fade show"
          onClick={closeMenu}
        ></div>
      )}
    </>
  );
}
