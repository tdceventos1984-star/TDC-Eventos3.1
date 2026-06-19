/**
 * Global date validation for events.
 * Compares an event's date with the current date to determine if it has expired.
 * Matches custom formats (e.g., "15-17 Nov, 2026", "12-14 Dez, 2026") as well as standard ISO dates.
 */
export function isEventExpired(dateStr: string): boolean {
  if (!dateStr) return false;

  // Try standard Date parsing first (in case it is an ISO or standard string)
  const isStandardISO = /^\d{4}-\d{2}-\d{2}/.test(dateStr);
  if (isStandardISO) {
    const directDate = new Date(dateStr);
    if (!isNaN(directDate.getTime())) {
      const now = new Date();
      return directDate.getTime() < now.getTime();
    }
  }

  // Parse custom format like "15-17 Nov, 2026" or "12-14 Dez, 2026"
  try {
    const monthsMap: { [key: string]: number } = {
      jan: 0, fev: 1, mar: 2, abr: 3, mai: 4, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, set: 8, oct: 9, out: 9, nov: 10, dec: 11, dez: 11
    };

    // Regex to match: optional range starts (e.g., "15-17" or "17") then month (e.g. "Nov" or "Dez") then comma then year (e.g. "2026")
    const regex = /(?:(\d+)-)?(\d+)\s+([a-zA-Záéíóúãõ₢a-z]{3})[a-z]*\s*,?\s*(\d{4})/i;
    const match = dateStr.match(regex);
    if (match) {
      const day = parseInt(match[2], 10);
      const monthStr = match[3].toLowerCase().substring(0, 3);
      const year = parseInt(match[4], 10);
      const month = monthsMap[monthStr] !== undefined ? monthsMap[monthStr] : 0;
      
      // Create a Date object referring to the end of that day (23:59:59)
      const eventDate = new Date(year, month, day, 23, 59, 59, 999);
      const now = new Date();
      return eventDate.getTime() < now.getTime();
    }
  } catch (e) {
    console.error("Error parsing event date string:", dateStr, e);
  }

  return false;
}
