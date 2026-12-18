// Schematic map positions (x, y) on a 400x260 canvas.
export const CITIES = {
  Dhaka: [235, 110], Khulna: [120, 185], Satkhira: [55, 200], Jashore: [100, 130],
  Rajshahi: [70, 60], Sylhet: [350, 50], Chattogram: [340, 215], Barishal: [210, 205],
};
export const cityPos = (name = "") => CITIES[Object.keys(CITIES).find((c) => c.toLowerCase() === name.trim().toLowerCase())];
