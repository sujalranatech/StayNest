/**
 * Dormstel Static Website - Main Interactive Scripts
 * Handles mobile offcanvas navigation, hero/card carousels, and room filters.
 */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initScrollAnimations();
    initOffcanvasMenu();
    initHeroCarousel();
    initCardSliders();
    initRoomFilters();
    initHotelGallery();
    initBookingModal();
  });

  /**
   * Scroll-triggered fade animations matching AOS [data-aos]
   */
  function initScrollAnimations() {
    var els = document.querySelectorAll("[data-aos]");
    if (!els.length) return;

    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) {
        el.classList.add("aos-animate");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("aos-animate");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    els.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add("aos-animate");
      } else {
        el.classList.remove("aos-animate");
        observer.observe(el);
      }
    });
  }

  /**
   * Hotel & Room detail gallery thumbnail switcher + Show more lightbox modal
   */
  function initHotelGallery() {
    var mainImg = document.getElementById("hotelMainImage");
    var thumbs = Array.from(document.querySelectorAll(".hotel-thumb"));
    if (!mainImg || !thumbs.length) return;

    var images = thumbs.map(function (t) {
      return t.src;
    });

    thumbs.forEach(function (thumb) {
      if (!thumb.closest(".room-thumb-more")) {
        thumb.addEventListener("click", function () {
          mainImg.src = thumb.src;
        });
      }
    });

    var moreBoxes = document.querySelectorAll(".room-thumb-more");
    if (!moreBoxes.length) return;

    var modal = document.createElement("div");
    modal.className = "room-lightbox-backdrop";
    modal.innerHTML =
      '<div class="room-lightbox-dialog" role="dialog" aria-modal="true" aria-label="Room Gallery">' +
      '  <button type="button" class="btn-close room-lightbox-close-x shadow-none" aria-label="Close"></button>' +
      '  <div class="room-lightbox-stage">' +
      '    <img id="roomLightboxImg" src="" alt="Room Photo">' +
      '    <button type="button" class="room-lightbox-arrow prev" aria-label="Previous photo"><i class="hicon hicon-edge-arrow-left"></i></button>' +
      '    <button type="button" class="room-lightbox-arrow next" aria-label="Next photo"><i class="hicon hicon-edge-arrow-right"></i></button>' +
      "  </div>" +
      '  <div class="room-lightbox-footer">' +
      '    <button type="button" class="btn btn-primary text-white px-4" id="roomLightboxClose">Close</button>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(modal);

    var modalImg = modal.querySelector("#roomLightboxImg");
    var prevBtn = modal.querySelector(".room-lightbox-arrow.prev");
    var nextBtn = modal.querySelector(".room-lightbox-arrow.next");
    var closeBtn = modal.querySelector("#roomLightboxClose");
    var closeXBtn = modal.querySelector(".room-lightbox-close-x");
    var currentIndex = 0;

    function showModalImage(idx) {
      currentIndex = (idx + images.length) % images.length;
      modalImg.src = images[currentIndex];
    }

    function openModal(startIndex) {
      showModalImage(startIndex || 0);
      modal.classList.add("show");
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.classList.remove("show");
      document.body.style.overflow = "";
    }

    moreBoxes.forEach(function (box) {
      box.addEventListener("click", function () {
        openModal(0);
      });
    });

    prevBtn.addEventListener("click", function () {
      showModalImage(currentIndex - 1);
    });
    nextBtn.addEventListener("click", function () {
      showModalImage(currentIndex + 1);
    });
    closeBtn.addEventListener("click", closeModal);
    closeXBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("show")) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowLeft") showModalImage(currentIndex - 1);
      if (e.key === "ArrowRight") showModalImage(currentIndex + 1);
    });
  }

  /**
   * Book Your Room popup modal on room & hotel detail pages (submits to booking.php)
   */
  function initBookingModal() {
    var triggers = document.querySelectorAll(".open-booking-modal");
    var hotelTriggers = document.querySelectorAll(".open-hotel-booking-modal");
    if (!triggers.length && !hotelTriggers.length) return;

    var modal = document.createElement("div");
    modal.className = "booking-modal-backdrop";
    modal.innerHTML =
      '<div class="booking-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="bookingModalTitle">' +
      '  <div class="booking-modal-header">' +
      '    <div>' +
      '      <h4 class="mb-0" id="bookingModalTitle">Book Your Room</h4>' +
      '      <small class="text-secondary" id="bookingRoomSubtitle"></small>' +
      "    </div>" +
      '    <button type="button" class="btn-close shadow-none" id="bookingCloseX" aria-label="Close"></button>' +
      "  </div>" +
      '  <div class="booking-modal-body">' +
      '    <form id="roomBookingForm" action="booking.php" method="POST">' +
      '      <input type="hidden" name="hotel_name" id="bookingHotelName" value="Dormstel Vadodara">' +
      '      <input type="hidden" name="room_name" id="bookingRoomName" value="">' +
      '      <input type="hidden" name="room_price" id="bookingRoomPrice" value="">' +
      '      <div class="row g-3">' +
      '        <div class="col-12 col-md-4"><label>First Name <span class="req">*</span></label><input type="text" class="form-control" name="first_name" required></div>' +
      '        <div class="col-12 col-md-4"><label>Middle Name</label><input type="text" class="form-control" name="middle_name"></div>' +
      '        <div class="col-12 col-md-4"><label>Last Name <span class="req">*</span></label><input type="text" class="form-control" name="last_name" required></div>' +
      '        <div class="col-12 col-md-6"><label>Email <span class="req">*</span></label><input type="email" class="form-control" name="email" required></div>' +
      '        <div class="col-12 col-md-6"><label>Contact Number <span class="req">*</span></label><input type="tel" class="form-control" name="phone" required></div>' +
      '        <div class="col-12 col-md-6"><label>Gender <span class="req">*</span></label><select class="form-select" name="gender" required><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>' +
      '        <div class="col-12 col-md-6"><label>Emergency Contact</label><input type="tel" class="form-control" name="emergency_contact"></div>' +
      '        <div class="col-12 col-md-6"><label>Booking Start Date <span class="req">*</span></label><input type="date" class="form-control" name="start_date" required></div>' +
      '        <div class="col-12 col-md-6"><label>Booking End Date <span class="req">*</span></label><input type="date" class="form-control" name="end_date" required></div>' +
      '        <div class="col-12"><label>Remark</label><textarea class="form-control" name="remark" rows="3"></textarea></div>' +
      '        <div class="col-12"><div id="bookingRecaptcha"></div></div>' +
      "      </div>" +
      '      <div class="booking-modal-footer">' +
      '        <button type="button" class="btn btn-secondary" id="bookingCancelBtn">Cancel</button>' +
      '        <button type="submit" class="btn btn-primary text-white">Submit Booking</button>' +
      "      </div>" +
      "    </form>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(modal);

    var hotelInput = modal.querySelector("#bookingHotelName");
    var roomInput = modal.querySelector("#bookingRoomName");
    var priceInput = modal.querySelector("#bookingRoomPrice");
    var subtitleEl = modal.querySelector("#bookingRoomSubtitle");
    var closeX = modal.querySelector("#bookingCloseX");
    var cancelBtn = modal.querySelector("#bookingCancelBtn");
    var recaptchaEl = modal.querySelector("#bookingRecaptcha");
    var recaptchaWidgetId = null;

    function openBookingWithData(hotel, room, price) {
      hotelInput.value = hotel || "Dormstel Vadodara";
      roomInput.value = room || "";
      priceInput.value = price || "";
      subtitleEl.textContent = room + (price ? " (" + price + ")" : "");

      if (recaptchaWidgetId === null && window.grecaptcha && typeof window.grecaptcha.render === "function") {
        recaptchaWidgetId = window.grecaptcha.render(recaptchaEl, {
          sitekey: "6LcAT4AsAAAAAGjwpSM43JIA6RXV6aFLrJThZZmr"
        });
      }

      modal.classList.add("show");
      document.body.style.overflow = "hidden";
    }

    function openBooking(btn) {
      openBookingWithData(
        btn.getAttribute("data-hotel-name") || "Dormstel Vadodara",
        btn.getAttribute("data-room-name") || document.title.split("|")[0].trim(),
        btn.getAttribute("data-room-price") || ""
      );
    }

    function closeBooking() {
      modal.classList.remove("show");
      document.body.style.overflow = "";
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openBooking(btn);
      });
    });

    closeX.addEventListener("click", closeBooking);
    cancelBtn.addEventListener("click", closeBooking);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeBooking();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal.classList.contains("show")) closeBooking();
    });

    if (hotelTriggers.length) {
      initHotelRoomSelectorModal(hotelTriggers, openBookingWithData);
    }
  }

  /**
   * Select a Room popup modal on hotel-detail.html -> opens Book Your Room on Next
   */
  function initHotelRoomSelectorModal(triggers, onNext) {
    var rooms = [
      {
        name: "Premium Dorms",
        beds: "44 Beds",
        baths: "3 Baths",
        price: "₹ 999 /night",
        image: "assets/images/rooms/premium-dorms.webp",
        url: "room-detail-premium-dorms.html"
      },
      {
        name: "Supreme Room",
        beds: "2 Beds",
        baths: "1 Baths",
        price: "₹ 2299 /night",
        image: "assets/images/rooms/supreme-room.webp",
        url: "room-detail-supreme-room.html"
      },
      {
        name: "Deluxe Room",
        beds: "2 Beds",
        baths: "1 Baths",
        price: "₹ 2099 /night",
        image: "assets/images/rooms/deluxe-room.webp",
        url: "room-detail-deluxe-room.html"
      }
    ];

    var cardsHtml = rooms
      .map(function (r, idx) {
        return (
          '<div class="col-12 col-md-4">' +
          '  <div class="select-room-card' + (idx === 0 ? " selected" : "") + '" data-room-index="' + idx + '">' +
          '    <div class="select-room-card-img">' +
          '      <img src="' + r.image + '" alt="' + r.name + '">' +
          '      <a href="' + r.url + '" class="select-room-eye" title="View ' + r.name + '"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 5c-7 0-10 7-10 7s3 7 10 7 10-7 10-7-3-7-10-7zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8z"/><circle cx="12" cy="12" r="2"/></svg></a>' +
          "    </div>" +
          '    <div class="select-room-card-body">' +
          '      <input type="radio" name="selectedHotelRoom" class="select-room-radio" value="' + idx + '"' + (idx === 0 ? " checked" : "") + ">" +
          "      <div>" +
          '        <div class="fw-medium">' + r.name + "</div>" +
          '        <div class="small text-secondary mt-1"><i class="hicon hicon-bed me-1"></i>' + r.beds + ' &nbsp; <i class="hicon hicon-bathtub me-1"></i>' + r.baths + "</div>" +
          '        <div class="select-room-price">Starting from ' + r.price + "</div>" +
          "      </div>" +
          "    </div>" +
          "  </div>" +
          "</div>"
        );
      })
      .join("");

    var selectModal = document.createElement("div");
    selectModal.className = "booking-modal-backdrop";
    selectModal.innerHTML =
      '<div class="booking-modal-dialog select-room-dialog" role="dialog" aria-modal="true" aria-labelledby="selectRoomTitle">' +
      '  <div class="booking-modal-header">' +
      '    <h4 class="mb-0" id="selectRoomTitle">Select a Room</h4>' +
      '    <button type="button" class="btn-close shadow-none" id="selectRoomCloseX" aria-label="Close"></button>' +
      "  </div>" +
      '  <div class="booking-modal-body">' +
      '    <label class="mb-3">Choose Your Room <span class="req">*</span></label>' +
      '    <div class="row g-3">' + cardsHtml + "</div>" +
      '    <div class="booking-modal-footer">' +
      '      <button type="button" class="btn btn-secondary" id="selectRoomCancel">Cancel</button>' +
      '      <button type="button" class="btn btn-primary text-white" id="selectRoomNext">Next</button>' +
      "    </div>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(selectModal);

    var selectedIndex = 0;
    var cards = selectModal.querySelectorAll(".select-room-card");
    var closeX = selectModal.querySelector("#selectRoomCloseX");
    var cancelBtn = selectModal.querySelector("#selectRoomCancel");
    var nextBtn = selectModal.querySelector("#selectRoomNext");

    function selectCard(idx) {
      selectedIndex = idx;
      cards.forEach(function (c, i) {
        c.classList.toggle("selected", i === idx);
        var radio = c.querySelector(".select-room-radio");
        if (radio) radio.checked = i === idx;
      });
    }

    cards.forEach(function (card, idx) {
      card.addEventListener("click", function (e) {
        if (e.target.closest(".select-room-eye")) return;
        selectCard(idx);
      });
    });

    function openSelectModal() {
      selectCard(0);
      selectModal.classList.add("show");
      document.body.style.overflow = "hidden";
    }

    function closeSelectModal() {
      selectModal.classList.remove("show");
      document.body.style.overflow = "";
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", openSelectModal);
    });

    closeX.addEventListener("click", closeSelectModal);
    cancelBtn.addEventListener("click", closeSelectModal);
    selectModal.addEventListener("click", function (e) {
      if (e.target === selectModal) closeSelectModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && selectModal.classList.contains("show")) closeSelectModal();
    });

    nextBtn.addEventListener("click", function () {
      var chosen = rooms[selectedIndex];
      closeSelectModal();
      if (chosen && typeof onNext === "function") {
        onNext("Dormstel Vadodara", chosen.name, chosen.price);
      }
    });
  }

  /**
   * Mobile offcanvas navigation drawer
   */
  function initOffcanvasMenu() {
    var toggler = document.querySelector(".navbar-toggler");
    var offcanvas = document.getElementById("offcanvasNavbar");
    if (!toggler || !offcanvas) return;

    var closeBtn = offcanvas.querySelector(".btn-close");
    var backdrop = null;

    function openMenu() {
      offcanvas.classList.add("show");
      offcanvas.style.visibility = "visible";
      document.body.style.overflow = "hidden";

      if (!backdrop) {
        backdrop = document.createElement("div");
        backdrop.className = "offcanvas-backdrop fade show";
        backdrop.addEventListener("click", closeMenu);
        document.body.appendChild(backdrop);
      }
    }

    function closeMenu() {
      offcanvas.classList.remove("show");
      offcanvas.style.visibility = "";
      document.body.style.overflow = "";

      if (backdrop && backdrop.parentNode) {
        backdrop.parentNode.removeChild(backdrop);
        backdrop = null;
      }
    }

    toggler.addEventListener("click", function () {
      if (offcanvas.classList.contains("show")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeMenu);
    }

    var navLinks = offcanvas.querySelectorAll(".nav-link");
    navLinks.forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  /**
   * Simple static hero banner carousel with vertical dot navigation
   */
  function initHeroCarousel() {
    var slides = document.querySelectorAll(".hero-static-slide");
    var dots = document.querySelectorAll(".hero-dot");
    if (slides.length <= 1) return;

    var current = 0;

    function showSlide(index) {
      current = index;
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.style.display = active ? "block" : "none";
        slide.classList.toggle("is-active", active);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === index);
        dot.setAttribute("aria-pressed", i === index ? "true" : "false");
      });
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        showSlide(i);
      });
    });

    setInterval(function () {
      showSlide((current + 1) % slides.length);
    }, 6000);
  }

  /**
   * Horizontal card sliders (prev / next arrow scroll)
   */
  function initCardSliders() {
    var sliders = document.querySelectorAll(".splide");
    sliders.forEach(function (slider) {
      var track = slider.querySelector(".static-card-grid");
      var prevBtn = slider.querySelector(".splide__arrow--prev");
      var nextBtn = slider.querySelector(".splide__arrow--next");
      if (!track) return;

      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          track.scrollBy({ left: -340, behavior: "smooth" });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          track.scrollBy({ left: 340, behavior: "smooth" });
        });
      }
    });
  }

  /**
   * Room / Hotel list page filter controls & dual-thumb budget slider
   */
  function initRoomFilters() {
    var filterForm = document.getElementById("roomFilterSidebar");
    if (!filterForm) return;

    var minInput = document.getElementById("minBudgetRange");
    var maxInput = document.getElementById("maxBudgetRange");
    var track = filterForm.querySelector(".dual-range-track");
    var minLabel = document.getElementById("minBudgetLabel");
    var maxLabel = document.getElementById("maxBudgetLabel");

    function formatRs(val) {
      return val >= 1000 ? "Rs " + Math.round(val / 1000) + "k" : "Rs " + val;
    }

    function updateSlider() {
      if (!minInput || !maxInput) return;
      var minVal = parseInt(minInput.value, 10);
      var maxVal = parseInt(maxInput.value, 10);
      if (minVal > maxVal) {
        minVal = maxVal;
        minInput.value = minVal;
      }
      var maxRange = parseInt(maxInput.max, 10) || 100000;
      var leftPct = (minVal / maxRange) * 100;
      var rightPct = (maxVal / maxRange) * 100;
      if (track) {
        track.style.left = leftPct + "%";
        track.style.width = Math.max(0, rightPct - leftPct) + "%";
      }
      if (minLabel) minLabel.textContent = formatRs(minVal);
      if (maxLabel) maxLabel.textContent = formatRs(maxVal);
    }

    if (minInput && maxInput) {
      minInput.addEventListener("input", function () {
        if (parseInt(minInput.value, 10) > parseInt(maxInput.value, 10)) {
          minInput.value = maxInput.value;
        }
        updateSlider();
      });
      maxInput.addEventListener("input", function () {
        if (parseInt(maxInput.value, 10) < parseInt(minInput.value, 10)) {
          maxInput.value = minInput.value;
        }
        updateSlider();
      });
      updateSlider();
    }

    var roomCards = document.querySelectorAll(".room-card-col");
    var applyBtn = document.getElementById("applyRoomFilters");
    var clearBtn = document.getElementById("clearRoomFilters");
    var emptyMsg = document.getElementById("noRoomsMessage");

    function applyFilters() {
      if (!roomCards.length) return;
      var checkedRoomTypes = Array.from(
        filterForm.querySelectorAll('input[name="roomType"]:checked')
      ).map(function (el) {
        return el.value;
      });

      var checkedBaths = Array.from(
        filterForm.querySelectorAll('input[name="baths"]:checked')
      ).map(function (el) {
        return el.value;
      });

      var checkedAmenities = Array.from(
        filterForm.querySelectorAll('input[name="amenity"]:checked')
      ).map(function (el) {
        return el.value;
      });

      var checkedServices = Array.from(
        filterForm.querySelectorAll('input[name="service"]:checked')
      ).map(function (el) {
        return el.value;
      });

      var minPrice = minInput ? parseInt(minInput.value, 10) : 0;
      var maxPrice = maxInput ? parseInt(maxInput.value, 10) : Infinity;

      var visibleCount = 0;
      roomCards.forEach(function (card) {
        var cardType = card.getAttribute("data-room-type") || "";
        var cardBaths = card.getAttribute("data-baths") || "";
        var cardPrice = parseInt(card.getAttribute("data-price") || "0", 10);
        var cardAmenities = (card.getAttribute("data-amenities") || "").split(",");
        var cardServices = (card.getAttribute("data-services") || "").split(",");

        var typeMatch =
          checkedRoomTypes.length === 0 || checkedRoomTypes.indexOf(cardType) !== -1;
        var bathMatch =
          checkedBaths.length === 0 || checkedBaths.indexOf(cardBaths) !== -1;
        var priceMatch = cardPrice >= minPrice && cardPrice <= maxPrice;
        var amenityMatch = checkedAmenities.every(function (am) {
          return cardAmenities.indexOf(am) !== -1;
        });
        var serviceMatch = checkedServices.every(function (sv) {
          return cardServices.indexOf(sv) !== -1;
        });

        if (typeMatch && bathMatch && priceMatch && amenityMatch && serviceMatch) {
          card.style.display = "";
          visibleCount++;
        } else {
          card.style.display = "none";
        }
      });

      if (emptyMsg) {
        emptyMsg.style.display = visibleCount === 0 ? "block" : "none";
      }
    }

    if (applyBtn) {
      applyBtn.addEventListener("click", applyFilters);
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        filterForm
          .querySelectorAll('input[type="checkbox"]')
          .forEach(function (cb) {
            cb.checked = false;
          });
        if (minInput) minInput.value = minInput.min || 0;
        if (maxInput) maxInput.value = maxInput.max || 100000;
        updateSlider();
        applyFilters();
      });
    }
  }
})();
