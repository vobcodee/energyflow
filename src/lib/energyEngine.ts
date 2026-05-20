export type EnergyPoint = {
  time: string; // "07:00"
  hour: number; // 0-23
  value: number; // 0-100
  isFuture: boolean;
};

export type EnergyForecast = {
  points: EnergyPoint[];
  currentValue: number;
  lowestPoint: EnergyPoint;
  highestPoint: EnergyPoint;
};

/**
 * Computes the 24-hour energy forecast starting from the user's wake time using the Two-Process Model.
 */
export function calculateEnergyForecast(
  bedtimeStr: string,
  wakeTimeStr: string,
  qualityScore: number,
  fatigueLevel: number
): EnergyForecast {
  const bedtime = new Date(bedtimeStr);
  const wakeTime = new Date(wakeTimeStr);
  const now = new Date();

  // 1. Calculate actual sleep duration
  const diffMs = wakeTime.getTime() - bedtime.getTime();
  const sleepDurationMins = isNaN(diffMs) || diffMs <= 0 ? 480 : Math.floor(diffMs / 60000);
  const sleepDurationHrs = sleepDurationMins / 60;

  // 2. Compute Base Energy at Wake-Up (E0)
  // Target sleep duration is 8 hours (480 mins). Sleep quality is 1-5. Fatigue is 1-5.
  const Q = qualityScore / 5; // 0.2 to 1.0
  const D = Math.min(sleepDurationHrs / 8, 1.25); // cap sleep duration scale at 1.25
  const F_modifier = (6 - fatigueLevel) / 5; // 0.2 to 1.0 (lower fatigue level = higher starting energy)

  let E0 = 45 + 25 * Q + 20 * D - 5 * (fatigueLevel - 1);
  E0 = Math.max(35, Math.min(95, E0)); // Bound starting energy between 35 and 95

  // 3. Helper for Circadian Oscillation C(t) where t is the hour of the day (0-23)
  // Peaking at 10:30 AM and 7:30 PM, dipping at 2:30 PM and 4:30 AM
  const getCircadianComponent = (hr: number) => {
    return (
      14 * Math.cos((2 * Math.PI * (hr - 17.5)) / 24) +
      4.5 * Math.cos((4 * Math.PI * (hr - 14.5)) / 24)
    );
  };

  const wakeHour = wakeTime.getHours();
  const wakeCircadian = getCircadianComponent(wakeHour);

  const points: EnergyPoint[] = [];

  // Generate 24 hourly data points starting from the wake time
  for (let h = 0; h <= 24; h++) {
    const currentPointTime = new Date(wakeTime.getTime() + h * 60 * 60 * 1000);
    const hr = currentPointTime.getHours();
    
    // Process S: Homeostatic sleep pressure buildup (exponential)
    // S(h) = 24 * (1 - e^(-0.075 * h))
    const S = 24 * (1 - Math.exp(-0.075 * h));

    // Process C: Circadian difference relative to the wake-up circadian state
    const C_diff = getCircadianComponent(hr) - wakeCircadian;

    // Combined Alertness/Energy calculation
    let val = E0 - S + C_diff;
    val = Math.max(10, Math.min(100, Math.round(val)));

    // Format time label (e.g., "07:00" or "7 AM")
    const pad = (n: number) => n.toString().padStart(2, "0");
    const timeLabel = `${pad(hr)}:00`;

    // Determine if this point represents a future prediction
    // Note: If the forecast date is today, compare with 'now' hours.
    // If the forecast date is past/future, classify accordingly.
    const isFuture = currentPointTime.getTime() > now.getTime();

    points.push({
      time: timeLabel,
      hour: hr,
      value: val,
      isFuture,
    });
  }

  // Find current energy level (first point where isFuture changes, or closest to current time)
  let currentValue = points[0].value;
  let minDiff = Infinity;
  for (const pt of points) {
    const ptTime = new Date(wakeTime.getTime() + points.indexOf(pt) * 60 * 60 * 1000);
    const diff = Math.abs(ptTime.getTime() - now.getTime());
    if (diff < minDiff) {
      minDiff = diff;
      currentValue = pt.value;
    }
  }

  // Find lowest and highest energy points
  let lowestPoint = points[0];
  let highestPoint = points[0];
  for (const pt of points) {
    if (pt.value < lowestPoint.value) lowestPoint = pt;
    if (pt.value > highestPoint.value) highestPoint = pt;
  }

  return {
    points,
    currentValue,
    lowestPoint,
    highestPoint,
  };
}
