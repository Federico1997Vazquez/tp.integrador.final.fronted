import { useEffect, useState } from 'react';
import { getCourts } from '../services/courtService.js';
import { getAvailability } from '../services/bookingService.js';

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatSlotLabel(slot) {
  if (typeof slot === 'string') return slot;
  if (!slot || typeof slot !== 'object') return '';
  if (slot.time || slot.slot) return slot.time || slot.slot;
  const start = slot.start_time ? String(slot.start_time).slice(0, 5) : '';
  const end = slot.end_time ? String(slot.end_time).slice(0, 5) : '';
  return start && end ? `${start} a ${end}` : start || end;
}

export default function CourtsPage() {
  const [courts, setCourts] = useState([]);
  const [loadingCourts, setLoadingCourts] = useState(true);
  const [courtsError, setCourtsError] = useState('');

  const [selectedCourtId, setSelectedCourtId] = useState('');
  const [selectedDate, setSelectedDate] = useState(getTodayDateString);
  const [availability, setAvailability] = useState(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCourts() {
      setLoadingCourts(true);
      setCourtsError('');
      try {
        const data = await getCourts();
        const list = Array.isArray(data) ? data : data?.courts || [];
        if (!active) return;
        setCourts(list);
        if (list.length > 0) {
          setSelectedCourtId(String(list[0].id));
        }
      } catch (err) {
        if (!active) return;
        setCourtsError(err.message || 'No se pudieron cargar las canchas');
      } finally {
        if (active) setLoadingCourts(false);
      }
    }

    loadCourts();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedCourtId || !selectedDate) {
      setAvailability(null);
      return;
    }

    let active = true;

    async function loadAvailability() {
      setLoadingAvailability(true);
      setAvailabilityError('');
      try {
        const data = await getAvailability({
          courtId: selectedCourtId,
          date: selectedDate,
        });
        if (!active) return;
        setAvailability(data);
      } catch (err) {
        if (!active) return;
        setAvailabilityError(err.message || 'No se pudo consultar la disponibilidad');
        setAvailability(null);
      } finally {
        if (active) setLoadingAvailability(false);
      }
    }

    loadAvailability();
    return () => {
      active = false;
    };
  }, [selectedCourtId, selectedDate]);

  const slots = Array.isArray(availability)
    ? availability
    : availability?.slots || availability?.availability || [];

  const bookedSlots = Array.isArray(availability?.bookedSlots)
    ? availability.bookedSlots
    : [];

  return (
    <section className="page-section">
      <h2>Canchas y Disponibilidad</h2>

      {loadingCourts && <p>Cargando canchas...</p>}
      {courtsError && (
        <p className="alert-error" role="alert">
          {courtsError}
        </p>
      )}

      {!loadingCourts && !courtsError && courts.length === 0 && (
        <p>No hay canchas cargadas todavía.</p>
      )}

      {!loadingCourts && courts.length > 0 && (
        <>
          <div className="card">
            <h3>Canchas</h3>
            <div className="court-pills">
              {courts.map((court) => {
                const isSelected = String(court.id) === String(selectedCourtId);
                return (
                  <button
                    key={court.id}
                    type="button"
                    className={isSelected ? 'pill pill-active' : 'pill'}
                    onClick={() => setSelectedCourtId(String(court.id))}
                  >
                    {court.name}
                    {court.sport ? ` (${court.sport})` : ''}
                    {court.price_per_hour !== undefined ? ` — $${court.price_per_hour}/h` : ''}
                    {court.is_active === false ? ' [Inactiva]' : ''}
                  </button>
                );
              })}
            </div>

            <div className="filters-row">
              <div className="field">
                <label htmlFor="court-select">Cancha</label>
                <select
                  id="court-select"
                  value={selectedCourtId}
                  onChange={(e) => setSelectedCourtId(e.target.value)}
                >
                  {courts.map((court) => (
                    <option key={court.id} value={String(court.id)}>
                      {court.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="date-input">Fecha</label>
                <input
                  id="date-input"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h3>Disponibilidad para {selectedDate}</h3>

            {loadingAvailability && <p>Consultando horarios...</p>}
            {availabilityError && (
              <p className="alert-error" role="alert">
                {availabilityError}
              </p>
            )}

            {!loadingAvailability && !availabilityError && slots.length > 0 && (
              <ul className="item-list">
                {slots.map((slot, index) => {
                  const label = formatSlotLabel(slot);
                  const available =
                    typeof slot === 'object' && slot !== null && 'available' in slot
                      ? slot.available
                      : true;

                  return (
                    <li key={slot.id || `${label}-${index}`} className="list-row">
                      <span>{label}</span>
                      <span
                        className={`badge ${available ? 'badge-active' : 'badge-muted'}`}
                      >
                        {available ? 'Disponible' : 'Ocupado'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}

            {!loadingAvailability &&
              !availabilityError &&
              slots.length === 0 &&
              availability && (
                <>
                  {bookedSlots.length === 0 ? (
                    <p className="notice-ok">
                      No hay turnos reservados en esta fecha (todos los horarios libres).
                    </p>
                  ) : (
                    <div>
                      <p>Turnos ya reservados en esta fecha:</p>
                      <ul className="item-list">
                        {bookedSlots.map((slot, idx) => (
                          <li key={slot?.id || idx} className="list-row">
                            <span>{formatSlotLabel(slot)}</span>
                            <span className="badge badge-muted">Ocupado</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
          </div>
        </>
      )}
    </section>
  );
}