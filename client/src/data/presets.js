/** Preset activities: co2eKg is indicative (kg CO2e per event) */
export const PRESETS = [
  { key: 'car_10km', label: 'Car trip (~10 km)', category: 'transport', co2eKg: 2.1 },
  { key: 'bus_10km', label: 'Bus trip (~10 km)', category: 'transport', co2eKg: 0.5 },
  { key: 'train_20km', label: 'Train (~20 km)', category: 'transport', co2eKg: 0.3 },
  { key: 'beef_meal', label: 'Beef meal', category: 'food', co2eKg: 5.0 },
  { key: 'chicken_meal', label: 'Chicken meal', category: 'food', co2eKg: 1.5 },
  { key: 'veg_meal', label: 'Vegetarian meal', category: 'food', co2eKg: 0.6 },
  { key: 'electricity_day', label: 'Home electricity (avg. day)', category: 'energy', co2eKg: 8.0 },
  { key: 'heating_hour', label: 'Gas heating (~1 hr)', category: 'energy', co2eKg: 0.4 },
]

export const CATEGORIES = [
  { id: 'food', label: 'Food' },
  { id: 'transport', label: 'Transport' },
  { id: 'energy', label: 'Energy' },
]
