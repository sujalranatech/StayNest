import { AppError, allocatedUnits, dateRange, isActiveReservation, quoteBooking, requireValue } from './domain.js';

export function createBookingService({ repo, payments, mailer, config, now = () => new Date() }) {
  async function allocate(tx, state, booking) {
    const time = now();
    const candidates = state.roomUnits.filter(u => u.slug === booking.roomSlug && !['ooo', 'dirty', 'inspecting'].includes(u.status));
    const numbers = candidates.map(u => u.number);
    const locks = await tx.findLocks(numbers, booking.dates, time);
    const stays = await tx.listReservations({ checkIn: { $lt: booking.checkOut }, checkOut: { $gt: booking.checkIn }, status: { $ne: 'Cancelled' } });
    const busy = new Set([...locks.filter(l => l.ref !== booking.ref).map(l => l.unit), ...stays.filter(r => r.ref !== booking.ref && isActiveReservation(r, time)).flatMap(allocatedUnits)]);
    const selected = candidates.filter(u => !busy.has(u.number)).slice(0, booking.roomsCount).map(u => u.number);
    requireValue(selected.length === booking.roomsCount, 'Not enough rooms are available for these dates. Please choose different dates or fewer rooms.', 409);
    await tx.removeExpiredLocks(numbers, booking.dates, time);
    await tx.releaseLocks(booking.ref);
    const expiresAt = booking.holdExpiresAt || new Date(`${booking.checkOut}T23:59:59Z`);
    await tx.insertLocks(selected.flatMap(unit => booking.dates.map(night => ({ _id: `${unit}:${night}`, unit, night, ref: booking.ref, expiresAt }))));
    return selected;
  }
  async function retryTransaction(work) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try { return await repo.transaction(work); }
      catch (error) { if (error.code !== 11000 || attempt === 2) throw error; }
    }
  }
  async function sendConfirmation(ref) {
    const booking = await repo.getReservation(ref);
    requireValue(booking && booking.status !== 'Pending' && booking.status !== 'Cancelled', 'Only a confirmed reservation can receive a confirmation email.', 409);
    if (booking.emailSentAt) return { sent: true };
    if (!mailer.enabled) { await repo.updateReservation(ref, { emailStatus: 'Disabled' }); return { sent: false, disabled: true }; }
    const claim = await repo.updateReservation(ref, { emailLeaseUntil: new Date(now().getTime() + 30000) }, { emailSentAt: { $exists: false }, $or: [{ emailLeaseUntil: { $exists: false } }, { emailLeaseUntil: null }, { emailLeaseUntil: { $lte: now() } }] });
    if (!claim) return { sent: false, pending: true };
    try {
      await mailer.send(booking);
      await repo.updateReservation(ref, { emailStatus: 'Sent', emailSentAt: now(), emailLeaseUntil: null });
      return { sent: true };
    } catch {
      await repo.updateReservation(ref, { emailStatus: 'Failed', emailLeaseUntil: null });
      return { sent: false, pending: true };
    }
  }
  async function refund(ref) {
    const booking = await repo.getReservation(ref);
    requireValue(booking?.status === 'Cancelled' && ['Paid', 'Refunded'].includes(booking.paymentStatus), 'There is no paid cancellation to refund.', 409);
    if (booking.refundStatus === 'Refunded') return booking;
    if (!booking.paymentId || booking.paymentMethod === 'Pay at property' || booking.paymentMethod === 'Cash at property') return booking;
    try {
      const result = booking.refundId ? await payments.getRefund(booking.paymentId, booking.refundId) : await payments.refund(booking);
      requireValue(result.payment_id === booking.paymentId && result.amount === booking.amountPaise, 'Refund details do not match this booking.', 502);
      const processed = result.status === 'processed';
      return repo.updateReservation(ref, { refundId: result.id, refundStatus: processed ? 'Refunded' : result.status === 'failed' ? 'Failed' : 'Pending', paymentStatus: processed ? 'Refunded' : 'Paid' });
    } catch {
      await repo.updateReservation(ref, { refundStatus: 'Pending' });
      return repo.getReservation(ref);
    }
  }
  return {
    sendConfirmation, refund,
    async reserve(body, user, requestKey, admin = false) {
      const mode = admin ? 'pay_at_property' : config.paymentMode;
      requireValue(['pay_at_property', 'razorpay'].includes(mode), 'Reservations are temporarily unavailable.', 503);
      if (mode === 'razorpay') requireValue(config.razorpayKeyId && config.razorpayKeySecret, 'Online reservations are not available yet.', 503);
      const booking = await retryTransaction(async tx => {
        const previous = await tx.getReservationByRequest(user.email, requestKey);
        if (previous) return previous;
        const state = await tx.getState();
        requireValue(state, 'The property catalog is not initialized.', 503);
        const quote = quoteBooking(state, body, user, mode, now());
        const units = await allocate(tx, state, quote);
        const { dates, ...data } = quote;
        const created = await tx.createReservation({ ...data, roomUnit: units[0], roomUnits: units, requestKey });
        await tx.addActivity(`Reservation ${created.ref} received`, `${created.room} · ${created.roomsCount} room(s)`);
        return created;
      });
      if (booking.status === 'Confirmed') await sendConfirmation(booking.ref);
      return repo.getReservation(booking.ref);
    },
    async availability(checkIn, checkOut) {
      const range = dateRange(checkIn, checkOut, now());
      const state = await repo.getState();
      requireValue(state, 'The property catalog is not initialized.', 503);
      const stays = await repo.listReservations({ checkIn: { $lt: checkOut }, checkOut: { $gt: checkIn }, status: { $ne: 'Cancelled' } });
      const locks = await repo.findLocks(state.roomUnits.map(u => u.number), range.dates, now());
      const busy = new Set([...stays.filter(r => isActiveReservation(r, now())).flatMap(allocatedUnits), ...locks.map(l => l.unit)]);
      const bookedByRoom = {}, availableByRoom = {};
      for (const room of state.rooms) {
        const units = state.roomUnits.filter(u => u.slug === room.slug && !['ooo', 'dirty', 'inspecting'].includes(u.status));
        bookedByRoom[room.name] = units.filter(u => busy.has(u.number)).length;
        availableByRoom[room.slug] = units.filter(u => !busy.has(u.number)).length;
      }
      return { bookedUnits: [...busy], bookedByRoom, availableByRoom };
    },
    async createOrder(ref) {
      requireValue(config.paymentMode === 'razorpay' && config.razorpayKeyId && config.razorpayKeySecret, 'Online payment is unavailable. No payment has been taken.', 503);
      const booking = await repo.getReservation(ref);
      requireValue(booking && booking.status !== 'Cancelled' && booking.paymentStatus === 'Unpaid', 'This reservation cannot be paid.', 409);
      requireValue(booking.pricingVersion === 2 && (!booking.holdExpiresAt || new Date(booking.holdExpiresAt) > now()), 'This payment hold has expired. Please make a new reservation.', 409);
      if (booking.orderId) return { ...booking, keyId: config.razorpayKeyId };
      const claim = await repo.updateReservation(ref, { orderLeaseUntil: new Date(now().getTime() + 30000) }, { $or: [{ orderLeaseUntil: { $exists: false } }, { orderLeaseUntil: null }, { orderLeaseUntil: { $lte: now() } }] });
      requireValue(claim, 'Checkout is being prepared. Please retry shortly.', 409);
      try {
        const order = await payments.createOrder(booking);
        requireValue(order.id && order.amount === booking.amountPaise && order.currency === booking.currency, 'Payment order could not be validated.', 502);
        await repo.updateReservation(ref, { orderId: order.id, orderLeaseUntil: null });
        return { ...booking, orderId: order.id, keyId: config.razorpayKeyId };
      } catch (error) {
        // Do not clear the lease on an uncertain network outcome: a provider order may already exist.
        throw error;
      }
    },
    async finalize(ref, paymentId) {
      const initial = await repo.getReservation(ref);
      requireValue(initial?.orderId, 'No payment order belongs to this reservation.', 409);
      if (initial.paymentId === paymentId && initial.status === 'Cancelled' && ['Paid', 'Refunded'].includes(initial.paymentStatus)) return initial.paymentStatus === 'Refunded' ? initial : refund(ref);
      const payment = await payments.getPayment(paymentId);
      requireValue(payment.id === paymentId && payment.order_id === initial.orderId && payment.amount === initial.amountPaise && payment.currency === initial.currency && payment.status === 'captured' && payment.captured === true, 'Payment is not captured or does not match this reservation.', 409);
      requireValue(!initial.paymentId || initial.paymentId === paymentId, 'This booking is already linked to another payment.', 409);
      let expired = false;
      let booking;
      try {
        booking = await retryTransaction(async tx => {
          const current = await tx.getReservation(ref);
          if (current.paymentId === paymentId && ['Paid', 'Refunded'].includes(current.paymentStatus)) return current;
          if (current.status === 'Cancelled') {
            expired = true;
            return tx.updateReservation(ref, { paymentId, paymentStatus: 'Paid', refundStatus: 'Pending', paymentMethod: 'Razorpay' });
          }
          const state = await tx.getState();
          const range = dateRange(current.checkIn, current.checkOut, now(), false);
          const units = await allocate(tx, state, { ...current, dates: range.dates, holdExpiresAt: null });
          await tx.extendLocks(ref, new Date(`${current.checkOut}T23:59:59Z`));
          return tx.updateReservation(ref, { status: 'Confirmed', paymentStatus: 'Paid', paymentId, paymentMethod: 'Razorpay', roomUnits: units, roomUnit: units[0], holdExpiresAt: null });
        });
      } catch (error) {
        if (!(error instanceof AppError && error.status === 409) && error.code !== 11000) throw error;
        expired = true;
        booking = await repo.updateReservation(ref, { status: 'Cancelled', paymentStatus: 'Paid', paymentId, paymentMethod: 'Razorpay', refundStatus: 'Pending' });
        await repo.releaseLocks(ref);
      }
      if (expired || booking.status === 'Cancelled') return refund(ref);
      await sendConfirmation(ref);
      return repo.getReservation(ref);
    },
    async cancel(ref, admin = false) {
      const result = await repo.transaction(async tx => {
        const booking = await tx.getReservation(ref);
        requireValue(booking, 'Reservation not found.', 404);
        if (booking.status === 'Cancelled') return booking;
        requireValue(!['Checked in', 'Checked out'].includes(booking.status), 'An in-house or completed stay cannot be cancelled.', 409);
        const state = await tx.getState();
        const hour = String(state.settings?.checkInTime || '14').split(':')[0].padStart(2, '0');
        const deadline = new Date(`${booking.checkIn}T${hour}:00:00+05:30`).getTime() - 48 * 3600000;
        requireValue(admin || booking.status === 'Pending' || now().getTime() <= deadline, 'The free cancellation window has closed. Please contact the property.', 409);
        await tx.releaseLocks(ref);
        const updated = await tx.updateReservation(ref, { status: 'Cancelled', refundStatus: booking.paymentStatus === 'Paid' ? 'Pending' : 'None' });
        await tx.addActivity(`Reservation ${ref} cancelled`);
        return updated;
      });
      return result.paymentStatus === 'Paid' && result.refundStatus !== 'Refunded' ? refund(ref) : result;
    },
  };
}
