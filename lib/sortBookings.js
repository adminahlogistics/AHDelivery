const bookedAt = (booking) => new Date(booking.createdAt || 0).getTime() || 0;

// Newest order first, with the deliveries of one order kept together in sequence.
export function sortNewestFirst(bookings) {
  const orderKey = (booking) => booking.batchReference || booking.reference;
  const orderTimes = new Map();
  bookings.forEach((booking) => {
    const key = orderKey(booking);
    orderTimes.set(key, Math.max(orderTimes.get(key) || 0, bookedAt(booking)));
  });

  return [...bookings].sort(
    (left, right) =>
      orderTimes.get(orderKey(right)) - orderTimes.get(orderKey(left)) ||
      orderKey(left).localeCompare(orderKey(right)) ||
      (left.batchIndex || 0) - (right.batchIndex || 0)
  );
}
