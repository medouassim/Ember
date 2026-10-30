// The academy's mark wherever the app needs one (sidebar, login, register):
// the first character of its name, upper-cased. Array.from keeps an emoji or
// other astral character whole instead of splitting a surrogate pair.
export function academyInitial(name: string): string {
  return (Array.from(name.trim())[0] ?? "").toUpperCase();
}
