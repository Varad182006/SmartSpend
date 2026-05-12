export const hexToRgb = (hex: string): [number, number, number] => {
  // Support 6 or 8 character hex codes
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})?$/i.exec(hex);
  if (!result) return [0.48, 0.22, 0.93]; // fallback to theme purple
  return [parseInt(result[1], 16) / 255, parseInt(result[2], 16) / 255, parseInt(result[3], 16) / 255];
};
