// Lagos is one hour ahead of UTC all year, so shifted UTC fields give local time.
const LAGOS_OFFSET_MS = 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_BLOCK = 3;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const toLagos = (value) => new Date(new Date(value).getTime() + LAGOS_OFFSET_MS);
const hourLabel = (hour) => `${hour % 12 || 12}${hour % 24 < 12 ? "am" : "pm"}`;

function hourBuckets() {
  return Array.from({ length: 24 / HOUR_BLOCK }, (_, index) => {
    const start = index * HOUR_BLOCK;
    return {
      key: index,
      label: hourLabel(start),
      title: `${hourLabel(start)} – ${hourLabel(start + HOUR_BLOCK)}`,
    };
  });
}

function dayBuckets(start, end, isWeek) {
  const buckets = [];
  for (let time = start; time <= end; time += DAY_MS) {
    const day = new Date(time);
    const date = `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`;
    const weekday = WEEKDAYS[day.getUTCDay()];
    buckets.push({
      key: time / DAY_MS,
      label: isWeek ? weekday : date,
      title: `${weekday} ${date}`,
    });
  }
  return buckets;
}

function monthBuckets(start, end) {
  const buckets = [];
  for (let key = start; key <= end; key += 1) {
    const month = MONTHS[key % 12];
    buckets.push({
      key,
      label: month,
      title: `${month} ${Math.floor(key / 12)}`,
    });
  }
  return buckets;
}

const startOfDay = (date) => Math.floor(date.getTime() / DAY_MS) * DAY_MS;
const monthKey = (date) => date.getUTCFullYear() * 12 + date.getUTCMonth();

// Counts finished trips per three hours, day or month, keeping the empty ones.
export function groupTrips(transactions, { period, from, now = Date.now() }) {
  const trips = transactions
    .filter(({ completedAt }) => !Number.isNaN(new Date(completedAt || "").getTime()))
    .map(({ completedAt, amount }) => ({ at: toLagos(completedAt), amount: amount || 0 }));
  const today = toLagos(now);
  const earliest = trips.reduce((first, { at }) => (at < first ? at : first), today);
  const start = from && period !== "all" ? toLagos(from) : earliest;

  let buckets;
  let getKey;
  if (period === "today") {
    buckets = hourBuckets();
    getKey = (at) => Math.floor(at.getUTCHours() / HOUR_BLOCK);
  } else if (period === "week" || period === "month") {
    buckets = dayBuckets(startOfDay(start), startOfDay(today), period === "week");
    getKey = (at) => startOfDay(at) / DAY_MS;
  } else {
    buckets = monthBuckets(monthKey(start), monthKey(today));
    getKey = monthKey;
  }

  const byKey = new Map(
    buckets.map((bucket) => [bucket.key, { ...bucket, trips: 0, earned: 0 }])
  );
  trips.forEach(({ at, amount }) => {
    const bucket = byKey.get(getKey(at));
    if (!bucket) return;
    bucket.trips += 1;
    bucket.earned += amount;
  });
  return [...byKey.values()];
}

// Whole-number gridlines, so the scale never shows half a trip.
export function getTripTicks(highest) {
  const rough = Math.max(1, highest) / 4;
  const power = 10 ** Math.floor(Math.log10(Math.max(1, rough)));
  const step = [1, 2, 5, 10].map((size) => size * power).find((size) => size >= rough);
  const count = Math.max(1, Math.ceil(highest / step));
  return Array.from({ length: count + 1 }, (_, index) => index * step);
}
