/**
 * Indicative exposure comparison and CO2 savings calculators.
 * All outputs are explicitly labeled as indicative estimates, never invented statistics.
 * Zero DOM dependencies.
 */

import { cpcbAqiToPm25, validateAqi } from './aqi.js';

/**
 * Estimate indicative daily PM2.5 exposure (µg/m³·hours) for a typical day vs
 * following the Clean Air Helper recommended plan.
 *
 * Assumptions (documented in README):
 * - Typical day without precautions assumes higher outdoor peak time, unsealed windows,
 *   dry sweeping/unvented cooking if applicable, and no N95 mask.
 * - Recommended day applies indicative infiltration/filtration/mask reductions:
 *   - Fitted N95 outdoors: ~80% reduction in inhaled PM2.5 during outdoor hours
 *   - Clean room / sealed gaps + wet mopping: ~25% indoor PM2.5 reduction
 *   - HEPA or DIY Corsi-Rosenthal box-fan filter: ~55% additional indoor reduction
 *   - Clean cooking / exhaust: avoids indoor biomass spike
 *
 * @param {object} params
 * @param {number} params.aqi
 * @param {string} [params.commuteMode]
 * @param {string} [params.cookingFuel]
 * @param {string} [params.purifier]
 * @param {string} [params.budget]
 * @returns {{
 *   isIndicative: true,
 *   outdoorPm25: number,
 *   typicalDailyExposure: number,
 *   recommendedDailyExposure: number,
 *   reductionPercent: number,
 *   assumptions: string[]
 * }}
 */
export function calculateExposureComparison({
  aqi,
  commuteMode = 'publicTransit',
  cookingFuel = 'lpgElectric',
  purifier = 'none',
  budget = 'freeOnly'
}) {
  const safeAqi = validateAqi(aqi) ?? 150;
  const outdoorPm25 = Math.max(5, cpcbAqiToPm25(safeAqi));

  // Typical outdoor hours by commute mode
  const outdoorHoursMap = {
    walk: 2.5,
    twoWheeler: 2.0,
    cycle: 2.0,
    publicTransit: 1.5,
    car: 1.0,
    stayHome: 0.5
  };
  const typicalOutdoorHours = outdoorHoursMap[commuteMode] ?? 1.5;
  const typicalIndoorHours = 24 - typicalOutdoorHours;

  // Typical indoor infiltration without sealing/purifier (~70% of outdoor PM2.5)
  const typicalIndoorPm25 = outdoorPm25 * 0.7;
  // Indicative indoor cooking spike if biomass/kerosene used without ventilation
  const cookingSpike =
    cookingFuel === 'biomassWood' || cookingFuel === 'keroseneCoal' ? 45 * 2 : 0;

  const typicalDailyExposure = Math.round(
    typicalOutdoorHours * outdoorPm25 +
      typicalIndoorHours * typicalIndoorPm25 +
      cookingSpike
  );

  // Recommended day:
  // 1. Shift/trim non-essential outdoor exposure in Poor+ AQI
  const recOutdoorHours =
    safeAqi > 200 ? Math.max(0.25, typicalOutdoorHours * 0.5) : typicalOutdoorHours;
  const recIndoorHours = 24 - recOutdoorHours;

  // 2. Mask factor in Moderate+ AQI (indicative 80% reduction with fitted N95)
  const maskFactor = safeAqi > 100 ? 0.2 : 0.85;

  // 3. Indoor sealing + wet mopping (~25% reduction over unsealed)
  let indoorFactor = 0.75;
  if (purifier === 'hepa' || purifier === 'diyBoxFan') {
    indoorFactor *= 0.45;
  } else if (budget === 'lowCost' || budget === 'moderate') {
    // Plan recommends DIY box fan or HEPA
    indoorFactor *= 0.5;
  }

  const recIndoorPm25 = typicalIndoorPm25 * indoorFactor;
  // Cooking with cross-ventilation / clean fuel shift reduces spike by ~70%
  const recCookingSpike = cookingSpike * 0.3;

  const recommendedDailyExposure = Math.round(
    recOutdoorHours * outdoorPm25 * maskFactor +
      recIndoorHours * recIndoorPm25 +
      recCookingSpike
  );

  const reductionPercent =
    typicalDailyExposure > 0
      ? Math.max(
          0,
          Math.min(
            95,
            Math.round(
              ((typicalDailyExposure - recommendedDailyExposure) /
                typicalDailyExposure) *
                100
            )
          )
        )
      : 0;

  return {
    isIndicative: true,
    outdoorPm25,
    typicalDailyExposure,
    recommendedDailyExposure,
    reductionPercent,
    assumptions: [
      'Indicative model only (µg/m³·hours), not a clinical measurement.',
      'Assumes ~70% typical indoor infiltration without sealing, and ~80% filtration for a well-fitted N95 outdoors.'
    ]
  };
}

/**
 * Calculate indicative weekly and annual CO2 savings (kg CO2e) from low-emission actions.
 * Uses conservative public emission-factor ranges (indicative only).
 *
 * @param {object} params
 * @param {number} [params.carKmReplacedPerWeek] - km of car/two-wheeler shifted to transit/walk/WFH
 * @param {boolean} [params.switchedToCleanCooking] - shifted from biomass/coal to LPG/induction
 * @param {boolean} [params.avoidedWasteBurning] - avoided burning garden/household waste
 * @param {number} [params.vehicleType] - 'car' (~0.18 kg/km) or 'twoWheeler' (~0.06 kg/km)
 * @returns {{
 *   isIndicative: true,
 *   weeklyKgCo2: number,
 *   annualKgCo2: number,
 *   treesEquivalent: number
 * }}
 */
export function calculateCo2Savings({
  carKmReplacedPerWeek = 0,
  switchedToCleanCooking = false,
  avoidedWasteBurning = true,
  vehicleType = 'car'
}) {
  const km = Math.max(0, Math.min(1000, Number(carKmReplacedPerWeek) || 0));
  const perKmKg = vehicleType === 'twoWheeler' ? 0.06 : 0.18;
  const transportSavings = km * perKmKg;
  // Indicative clean cooking shift: ~8 kg CO2e/week avoided black-carbon/inefficient biomass
  const cookingSavings = switchedToCleanCooking ? 8.0 : 0;
  // Indicative avoided waste burning (~3 kg CO2e/week per household)
  const wasteSavings = avoidedWasteBurning ? 3.0 : 0;

  const weeklyKgCo2 = Math.round((transportSavings + cookingSavings + wasteSavings) * 10) / 10;
  const annualKgCo2 = Math.round(weeklyKgCo2 * 52);
  // Rough indicative equivalence: ~21 kg CO2 absorbed per mature tree per year
  const treesEquivalent = Math.round((annualKgCo2 / 21) * 10) / 10;

  return {
    isIndicative: true,
    weeklyKgCo2,
    annualKgCo2,
    treesEquivalent
  };
}
