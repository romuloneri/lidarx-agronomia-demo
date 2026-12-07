export const DEMO_FIELD_ID = "f0483c24-08db-42b9-9cca-792ecc8db375"
export const DEMO_FARM_ID = "b10bccea-de33-4c4f-9f01-dc093544afcc"

export type DemoAgronomyQuery =
  | { operation: "fields" }
  | { operation: "rainfall" | "recommendation" | "soil-moisture" | "irrigation" |
      "microclimate" | "foliar" | "spraying" | "irrigation-economics" | "management-overview"; field_id: string }

const weatherAt = "2026-01-15T13:05:00.000Z"
const lastApplication = { started_at: "2026-01-14T11:00:00.000Z", ended_at: "2026-01-14T16:00:00.000Z", applied_mm: 9,
  source: "MANUAL", application_scope: "FULL_FIELD", recharge: null }
const storageChange = { profile_depth_cm: 60, storage_change_mm: 2.1 }
const firstSoilLayer = { depth_cm: 20, moisture_pct_vol: 18.2 }
const waterReserve = { available_water_pct: 78, trigger_available_water_pct: 67 }
const observedRainMm = 6.4
const weather = {
  observed_at: weatherAt, source: "Estação meteorológica demonstrativa 01",
  air_temperature_c: 23.3, relative_humidity_pct: 87, dew_point_c: 21,
  wind_speed_kmh: 8.4, wind_from_deg: 72, wind_from: "ENE",
}

const foliar = {
  observed_at: weatherAt, source: "Sensor foliar demonstrativo 01",
  leaf_temperature_c: 22, wetness_signal_pct: 54.2, state: "wet",
  current_episode: {
    started_at: "2026-01-15T11:40:00.000Z", elapsed_minutes: 85,
    dried_at: null, probable_origin: "rain",
    evidence: "A chuva fictícia coincidiu com o início do episódio e não houve irrigação registrada na janela.",
  },
}

export function demoAgronomy(query: DemoAgronomyQuery) {
  const field = { field_id: DEMO_FIELD_ID, field_name: "Talhão Demonstrativo 01", crop: "Soja" }
  const base = { environment: "demo", farm_id: DEMO_FARM_ID, farm_name: "Fazenda Demonstrativa LiDarX", time_zone: "America/Sao_Paulo" }
  if (query.operation === "fields") return { ...base, count: 1, truncated: false, fields: [field] }
  if (query.field_id !== DEMO_FIELD_ID) return null
  if (query.operation === "microclimate") return { ...base, ...field, ...weather }
  if (query.operation === "foliar") return { ...base, ...field, ...foliar }
  if (query.operation === "spraying") return { ...base, ...field, assessed_at: weatherAt, status: "attention",
    wind_speed_kmh: weather.wind_speed_kmh, spray_delta_t_c: 1.6,
    foliar_wetness: foliar.state, forecast_rain_next_2h_mm: 1.8,
    reason: "Molhamento foliar ainda detectado, ΔT baixo e chuva prevista nas próximas duas horas.",
    next_check: "Reavaliar quando a folha secar, cruzando ΔT, vento e previsão de chuva." }
  if (query.operation === "irrigation-economics") {
    const { applied_mm: appliedMm, ended_at } = lastApplication
    const irrigatedAreaHa = 100
    const energyKwh = 680
    const tariffBrlPerKwh = 0.52
    const costBrl = energyKwh * tariffBrlPerKwh
    return { ...base, ...field, status: "available", ended_at,
      applied_mm: appliedMm, irrigated_area_ha: irrigatedAreaHa, energy_kwh: energyKwh, tariff_brl_per_kwh: tariffBrlPerKwh,
      energy_cost_brl: costBrl, energy_cost_brl_per_mm_ha_applied: Number((costBrl / (appliedMm * irrigatedAreaHa)).toFixed(4)),
      energy_cost_brl_per_mm_ha_infiltrated: null,
      reason: "A recarga observada é pontual. Falta uma estimativa de infiltração representativa da área irrigada." }
  }
  if (query.operation === "management-overview") return { ...base, ...field, assessed_at: weatherAt,
    observed: { rainfall_mm: observedRainMm, rainfall_coverage: "complete", soil_moisture: firstSoilLayer,
      last_application_mm: lastApplication.applied_mm, storage_at_station: storageChange, foliar_wetness: foliar.state },
    official_management: { status: "monitor", ...waterReserve, recommended_gross_mm: null },
    interpretation: "A reserva publicada está acima do gatilho. A última aplicação teve recarga observada na estação, enquanto a chuva do dia e o molhamento foliar pedem reavaliação antes de pulverizar.",
    limitation: "A recarga na estação descreve o ponto instrumentado." }
  if (query.operation === "rainfall") return { ...base, ...field, count: 1,
    from: "2026-01-15T03:00:00.000Z", to: "2026-01-15T13:20:00.000Z",
    rainfall_mm: observedRainMm, coverage: "complete", source: "station", missing_intervals: [] }
  if (query.operation === "soil-moisture") return { ...base, ...field, count: 2,
    status: "current", observed_at: "2026-01-15T13:05:00.000Z", source: "Sonda demonstrativa 01",
    layers: [firstSoilLayer, { depth_cm: 40, moisture_pct_vol: 20.6 }] }
  if (query.operation === "irrigation") return { ...base, ...field, count: 2, status: "available",
    from: "2025-12-16T13:20:00.000Z", to: "2026-01-15T13:20:00.000Z",
    application: lastApplication,
    station_passage: { started_at: "2026-01-14T14:00:00.000Z", ended_at: "2026-01-14T14:10:00.000Z", captured_mm_at_station: 8.4,
      source: "pressure_gauge", recharge: { ...storageChange,
        from: "2026-01-14T13:40:00.000Z", to: "2026-01-14T18:00:00.000Z", estimated_to_soil_mm: null, stored_pct_of_estimate: null } } }
  return { ...base, ...field, count: 1, truncated: false, status: "published",
    units: [{ unit_id: DEMO_FIELD_ID, unit_name: field.field_name, unit_type: "field", publication_id: "demo-2026-01-15",
      published_at: "2026-01-15T11:00:00.000Z", source: "BALANCO_HIDRICO_OFFICIAL", status: "monitor",
      state_label: "SEM APLICAÇÃO", reason: "A decisão publicada indica reserva suficiente para este talhão demonstrativo.",
      recommended_gross_mm: null, ...waterReserve, water_basis: "publication", historical_observation_at: null,
      deficit_to_field_capacity_mm: 8.1 }] }
}
