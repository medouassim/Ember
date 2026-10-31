// Colours that leave the server for public use must be plain #RGB or #RRGGBB,
// so they can go straight into CSS. Anything else is dropped.
const HEX_COLOR = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function validHexColor(value: unknown): string | undefined {
  return typeof value === "string" && HEX_COLOR.test(value.trim()) ? value.trim() : undefined;
}
