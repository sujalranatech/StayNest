import type { FilterOption } from "../data/dormstelData";

export interface FilterState {
  minBudget: number;
  maxBudget: number;
  roomTypes: string[];
  baths: string[];
  amenities: string[];
  services: string[];
}

interface FilterSidebarProps {
  maxBudgetLimit: number;
  budgetStep: number;
  draft: FilterState;
  onDraftChange: (next: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
  roomTypeOptions: FilterOption[];
  bathOptions: FilterOption[];
  amenityOptions: FilterOption[];
  serviceOptions: FilterOption[];
}

function formatRs(val: number) {
  return val >= 1000 ? `Rs ${Math.round(val / 1000)}k` : `Rs ${val}`;
}

function toggleItem(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function FilterSidebar({
  maxBudgetLimit,
  budgetStep,
  draft,
  onDraftChange,
  onApply,
  onClear,
  roomTypeOptions,
  bathOptions,
  amenityOptions,
  serviceOptions,
}: FilterSidebarProps) {
  const leftPct = (draft.minBudget / maxBudgetLimit) * 100;
  const rightPct = (draft.maxBudget / maxBudgetLimit) * 100;

  return (
    <aside className="col-12 col-xxl-3 col-xl-3 col-lg-4 col-md-12">
      <div id="roomFilterSidebar" className="filter-sidebar">
        <div className="d-flex justify-content-between mb-3">
          <button type="button" id="applyRoomFilters" className="btn btn-outline-primary btn-sm" onClick={onApply}>
            Apply
          </button>
          <button type="button" id="clearRoomFilters" className="btn btn-outline-danger btn-sm" onClick={onClear}>
            Clear All
          </button>
        </div>

        <div className="mb-3">
          <label className="fw-bold d-block mb-1">Your budget (per night)</label>
          <div className="dual-range-slider">
            <div className="dual-range-rail"></div>
            <div
              className="dual-range-track"
              style={{
                left: `${leftPct}%`,
                width: `${Math.max(0, rightPct - leftPct)}%`,
              }}
            ></div>
            <input
              type="range"
              id="minBudgetRange"
              min={0}
              max={maxBudgetLimit}
              step={budgetStep}
              value={draft.minBudget}
              aria-label="Minimum budget"
              onChange={(e) => {
                const val = Math.min(parseInt(e.target.value, 10), draft.maxBudget);
                onDraftChange({ ...draft, minBudget: val });
              }}
            />
            <input
              type="range"
              id="maxBudgetRange"
              min={0}
              max={maxBudgetLimit}
              step={budgetStep}
              value={draft.maxBudget}
              aria-label="Maximum budget"
              onChange={(e) => {
                const val = Math.max(parseInt(e.target.value, 10), draft.minBudget);
                onDraftChange({ ...draft, maxBudget: val });
              }}
            />
          </div>
          <div className="d-flex justify-content-between small text-secondary">
            <span id="minBudgetLabel">{formatRs(draft.minBudget)}</span>
            <span id="maxBudgetLabel">{formatRs(draft.maxBudget)}</span>
          </div>
        </div>

        <hr />

        <div className="mb-3">
          <p className="fw-bold mb-2">Room Type</p>
          {roomTypeOptions.map((opt) => (
            <div key={opt.id} className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={opt.id}
                checked={draft.roomTypes.includes(opt.value)}
                onChange={() =>
                  onDraftChange({
                    ...draft,
                    roomTypes: toggleItem(draft.roomTypes, opt.value),
                  })
                }
              />
              <label className="form-check-label" htmlFor={opt.id}>
                {opt.label}
              </label>
            </div>
          ))}
        </div>

        <hr />

        <div className="mb-3">
          <p className="fw-bold mb-2">Bath Number</p>
          {bathOptions.map((opt) => (
            <div key={opt.id} className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={opt.id}
                checked={draft.baths.includes(opt.value)}
                onChange={() =>
                  onDraftChange({
                    ...draft,
                    baths: toggleItem(draft.baths, opt.value),
                  })
                }
              />
              <label className="form-check-label" htmlFor={opt.id}>
                {opt.label}
              </label>
            </div>
          ))}
        </div>

        <hr />

        <div className="mb-3">
          <p className="fw-bold mb-2">Amenities</p>
          {amenityOptions.map((opt) => (
            <div key={opt.id} className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={opt.id}
                checked={draft.amenities.includes(opt.value)}
                onChange={() =>
                  onDraftChange({
                    ...draft,
                    amenities: toggleItem(draft.amenities, opt.value),
                  })
                }
              />
              <label className="form-check-label" htmlFor={opt.id}>
                {opt.label}
              </label>
            </div>
          ))}
        </div>

        <hr />

        <div className="mb-2">
          <p className="fw-bold mb-2">Services</p>
          {serviceOptions.map((opt) => (
            <div key={opt.id} className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id={opt.id}
                checked={draft.services.includes(opt.value)}
                onChange={() =>
                  onDraftChange({
                    ...draft,
                    services: toggleItem(draft.services, opt.value),
                  })
                }
              />
              <label className="form-check-label" htmlFor={opt.id}>
                {opt.label}
              </label>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
