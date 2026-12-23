"use client";

import { useId } from "react";
import { DHAKA_AREAS, DISTRICTS, findDistrict, type BdAddress } from "@/lib/bd-address";
import { cn } from "@/lib/utils";

/**
 * Bangladesh delivery address form: Inside Dhaka (area/thana suggestions)
 * or Outside Dhaka (zila suggestions, then thana/upazila filtered by zila).
 * Typing filters the suggestions; free text is always allowed.
 */
export function AddressFields({
  value,
  onChange,
  idPrefix = "addr",
}: {
  value: BdAddress;
  onChange: (next: BdAddress) => void;
  idPrefix?: string;
}) {
  const uid = useId().replace(/[:]/g, "");
  const district = findDistrict(value.district);
  const inside = value.zone === "INSIDE_DHAKA";

  const set = (patch: Partial<BdAddress>) => onChange({ ...value, ...patch });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <span className="label">Delivery Zone</span>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Delivery zone">
          {(
            [
              { zone: "INSIDE_DHAKA", label: "Inside Dhaka" },
              { zone: "OUTSIDE_DHAKA", label: "Outside Dhaka" },
            ] as const
          ).map((option) => (
            <label
              key={option.zone}
              className={cn(
                "flex cursor-pointer items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold transition",
                value.zone === option.zone
                  ? "border-primary-500 bg-primary-50 text-primary-600"
                  : "border-ink-100 text-ink-700 hover:border-primary-300"
              )}
            >
              <input
                type="radio"
                name={`${idPrefix}-zone-${uid}`}
                checked={value.zone === option.zone}
                onChange={() =>
                  set({
                    zone: option.zone,
                    district: option.zone === "INSIDE_DHAKA" ? "Dhaka" : value.district === "Dhaka" ? "" : value.district,
                    area: "",
                  })
                }
                className="accent-primary-500"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      {inside ? (
        <div>
          <label className="label" htmlFor={`${idPrefix}-area-${uid}`}>Area / Thana</label>
          <input
            id={`${idPrefix}-area-${uid}`}
            required
            value={value.area}
            onChange={(e) => set({ area: e.target.value })}
            className="input"
            placeholder="Start typing, e.g. Dhanmondi"
            list={`${idPrefix}-areas-${uid}`}
            autoComplete="off"
          />
          <datalist id={`${idPrefix}-areas-${uid}`}>
            {DHAKA_AREAS.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>
      ) : (
        <>
          <div>
            <label className="label" htmlFor={`${idPrefix}-district-${uid}`}>Zila (District)</label>
            <input
              id={`${idPrefix}-district-${uid}`}
              required
              value={value.district}
              onChange={(e) => set({ district: e.target.value, area: "" })}
              className="input"
              placeholder="Start typing, e.g. Chattogram"
              list={`${idPrefix}-districts-${uid}`}
              autoComplete="off"
            />
            <datalist id={`${idPrefix}-districts-${uid}`}>
              {DISTRICTS.map((d) => (
                <option key={d.name} value={d.name} label={`${d.division} Division`} />
              ))}
            </datalist>
            {district && (
              <p className="mt-1.5 text-xs text-ink-500">Division: {district.division}</p>
            )}
          </div>
          <div>
            <label className="label" htmlFor={`${idPrefix}-thana-${uid}`}>Thana / Upazila</label>
            <input
              id={`${idPrefix}-thana-${uid}`}
              required
              value={value.area}
              onChange={(e) => set({ area: e.target.value })}
              className="input"
              placeholder={district ? `Thana in ${district.name}` : "Select zila first"}
              list={`${idPrefix}-thanas-${uid}`}
              autoComplete="off"
            />
            <datalist id={`${idPrefix}-thanas-${uid}`}>
              {(district?.upazilas ?? []).map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </div>
        </>
      )}

      <div className={inside ? "" : "sm:col-span-2"}>
        <label className="label" htmlFor={`${idPrefix}-postal-${uid}`}>Postal Code <span className="text-ink-400">(Optional)</span></label>
        <input
          id={`${idPrefix}-postal-${uid}`}
          value={value.postalCode}
          onChange={(e) => set({ postalCode: e.target.value })}
          className="input"
          placeholder={inside ? "1205" : "Postal code"}
          inputMode="numeric"
        />
      </div>

      <div className="sm:col-span-2">
        <label className="label" htmlFor={`${idPrefix}-line-${uid}`}>Full Address</label>
        <input
          id={`${idPrefix}-line-${uid}`}
          required
          value={value.address}
          onChange={(e) => set({ address: e.target.value })}
          className="input"
          placeholder="House / holding, road, village, landmark"
        />
      </div>
    </div>
  );
}
