import { useEffect, useState } from 'react';
import { getCourts } from '../services/courtService.js';
import {
  getBookings,
  createBooking,
  cancelBooking,
} from '../services/bookingService.js';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateOnly(value) {
  if (!value) return '';
  const str = String(value);
  return str.includes('T') ? str.split('T')[0] : str.slice(0, 10);
}

function formatTimeShort(value) {
  if (!value) return '';
  const str = String(value);
  return str.length >= 5 ? str.slice(0, 5) : str;
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [courts, setCourts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [courtId, setCourtId] = useState('');
  const [date, setDate] = useState(getTodayDateString);
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('19:00');
  const [submitting, setSubmitting] = useState(false);
  const [cancelingId, setCancelingId] = useState(null);

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [bookingsData, courtsData] = await Promise.all([
        getBookings(),
        getCourts(),
      ]);

      const bookingList = Array.isArray(bookingsData)
        ? bookingsData
        : bookingsData?.bookings || [];
      const courtList = Array.isArray(courtsData)
        ? courtsData
        : courtsData?.courts || [];

      setBookings(bookingList);
      setCourts(courtList);

      if (courtList.length > 0) {
        setCourtId((prev) => prev || String(courtList[0].id));
      }
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las reservas');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateBooking(e) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (endTime <= startTime) {
      setError('La hora "Hasta" debe ser posterior a la hora "Desde".');
      return;
    }

    setSubmitting(true);

    try {
      await createBooking({
        court_id: Number(courtId) || courtId,
        booking_date: date,
        start_time: startTime,
        end_time: endTime,
      });
      setNotice('Reserva creada correctamente.');
      await loadData();
    } catch (err) {
      setError(err.message || 'No se pudo crear la reserva');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelBooking(id) {
    setError('');
    setNotice('');
    setCancelingId(id);

    try {
      await cancelBooking(id);
      setNotice('Reserva cancelada.');
      await loadData();
    } catch (err) {
      setError(err.message || 'No se pudo cancelar la reserva');
    } finally {
      setCancelingId(null);
    }
  }

  const courtNameById = new Map(
    courts.map((c) => [String(c.id), c.name])
  );

  return (
    <section className="page-section">
      <h2>Mis Reservas</h2>

      {error && <p className="alert-error" role="alert">{error}</p>}
      {notice && <p className="notice-ok">{notice}</p>}

      <div className="card">
        <h3>Nueva reserva</h3>
        <form className="booking-form" onSubmit={handleCreateBooking}>
          <div className="field">
            <label htmlFor="booking-court">Cancha</label>
            <select
              id="booking-court"
              value={courtId}
              onChange={(e) => setCourtId(e.target.value)}
              required
            >
              {courts.map((court) => (
                <option key={court.id} value={String(court.id)}>
                  {court.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="booking-date">Fecha</label>
            <input
              id="booking-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="booking-start">Desde</label>
            <input
              id="booking-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="booking-end">Hasta</label>
            <input
              id="booking-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={submitting || !courtId}>
            {submitting ? 'Reservando...' : 'Crear reserva'}
          </button>
        </form>
      </div>

      <div className="card">
        <h3>Reservas registradas</h3>
        {loading && <p>Cargando reservas...</p>}

        {!loading && bookings.length === 0 && (
          <p>No tenés reservas registradas todavía.</p>
        )}

        {!loading && bookings.length > 0 && (
          <ul className="item-list">
            {bookings.map((booking) => {
              const courtLabel =
                booking.court_name ||
                courtNameById.get(String(booking.court_id)) ||
                `Cancha #${booking.court_id}`;
              const bookingDate = formatDateOnly(
                booking.booking_date || booking.date || ''
              );
              const start = formatTimeShort(booking.start_time);
              const end = formatTimeShort(booking.end_time);
              const status = booking.status || 'confirmada';
              const isCancelled =
                status === 'cancelled' ||
                status === 'canceled' ||
                status === 'cancelada';

              return (
                <li key={booking.id} className="list-row">
                  <div>
                    <strong>{courtLabel}</strong>
                    {bookingDate ? ` — ${bookingDate}` : ''}{' '}
                    {start && end ? `(${start} a ${end})` : ''}{' '}
                    <span className={`badge ${isCancelled ? 'badge-muted' : 'badge-active'}`}>
                      {status}
                    </span>
                  </div>
                  {!isCancelled && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={cancelingId === booking.id}
                    >
                      {cancelingId === booking.id ? 'Cancelando...' : 'Cancelar'}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}