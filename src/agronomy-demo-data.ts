export const DEMO_FIELD_ID = "f0483c24-08db-42b9-9cca-792ecc8db375"
export const DEMO_FARM_ID = "b10bccea-de33-4c4f-9f01-dc093544afcc"

export type DemoAgronomyQuery =
  | { operation: "fields" }
  | { operation: "rainfall" | "recommendation" | "soil-moisture" | "irrigation"; field_id: string }

export function demoAgronomy(query: DemoAgronomyQuery) {
  const field = { field_id: DEMO_FIELD_ID, field_name: "Talhão Demonstrativo 01", crop: "Soja" }
  const base = { environment: "demo", farm_id: DEMO_FARM_ID, farm_name: "Fazenda Demonstrativa LiDarX", time_zone: "America/Sao_Paulo" }
  if (query.operation === "fields") return { ...base, count: 1, truncated: false, fields: [field] }
  if (query.field_id !== DEMO_FIELD_ID) return null
  if (query.operation === "rainfall") return { ...base, ...field, count: 1,
    from: "2026-01-15T03:00:00.000Z", to: "2026-01-15T13:20:00.000Z",
    rainfall_mm: 6.4, coverage: "complete", source: "station", missing_intervals: [] }
  if (query.operation === "soil-moisture") return { ...base, ...field, count: 2,
    status: "current", observed_at: "2026-01-15T13:05:00.000Z", source: "Sonda demonstrativa 01",
    layers: [{ depth_cm: 20, moisture_pct_vol: 18.2 }, { depth_cm: 40, moisture_pct_vol: 20.6 }] }
  if (query.operation === "irrigation") return { ...base, ...field, count: 2, status: "available",
    from: "2025-12-16T13:20:00.000Z", to: "2026-01-15T13:20:00.000Z",
    application: { started_at: "2026-01-14T11:00:00.000Z", ended_at: "2026-01-14T16:00:00.000Z", applied_mm: 9,
      source: "MANUAL", application_scope: "FULL_FIELD", recharge: null },
    station_passage: { started_at: "2026-01-14T14:00:00.000Z", ended_at: "2026-01-14T14:10:00.000Z", captured_mm_at_station: 8.4,
      source: "pressure_gauge", recharge: { profile_depth_cm: 60, storage_change_mm: 2.1,
        from: "2026-01-14T13:40:00.000Z", to: "2026-01-14T18:00:00.000Z", estimated_to_soil_mm: null, stored_pct_of_estimate: null } } }
  return { ...base, ...field, count: 1, truncated: false, status: "published",
    units: [{ unit_id: DEMO_FIELD_ID, unit_name: field.field_name, unit_type: "field", publication_id: "demo-2026-01-15",
      published_at: "2026-01-15T11:00:00.000Z", source: "BALANCO_HIDRICO_OFFICIAL", status: "monitor",
      state_label: "SEM APLICAÇÃO", reason: "A decisão publicada indica reserva suficiente para este talhão demonstrativo.",
      recommended_gross_mm: null, available_water_pct: 78, water_basis: "publication", historical_observation_at: null,
      trigger_available_water_pct: 67, deficit_to_field_capacity_mm: 8.1 }] }
}
