import {useEffect, useState} from 'react';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  return `${weekday}, ${dd}/${mm}`;
}

const empty = {roomId: '1', owner: 'Nam', title: '', date: '2026-12-28', startTime: '09:00', endTime: '10:00', repeatWeeks: '1'};

export default function BookingForm({initialRoomId}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState({...empty, roomId: initialRoomId ? String(initialRoomId) : empty.roomId});
  const [message, setMessage] = useState('');
  const [conflictInfo, setConflictInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/rooms').then((response) => response.json()).then(setRooms);
  }, []);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => {
      setForm({...form, [name]: event.target.value});
      setConflictInfo(null);
    },
  });

  const sendBooking = async (skipConflicts = false) => {
    setSubmitting(true);
    setMessage('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, skipConflicts}),
      });
      const result = await response.json();
      if (response.ok) {
        setConflictInfo(null);
        setMessage(`Đã đặt ${result.createdCount} buổi`);
      } else if (response.status === 409 && Array.isArray(result.conflicts) && result.conflicts.length > 0) {
        setConflictInfo({
          error: result.error,
          conflicts: result.conflicts,
          availableCount: result.availableCount ?? 0,
        });
      } else {
        setConflictInfo(null);
        setMessage(result.error || 'Không thể đặt phòng');
      }
    } catch {
      setMessage('Không kết nối được máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    await sendBooking(false);
  };

  return (
    <form onSubmit={submit}>
      <label>Phòng <select {...field('roomId')}>{rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}</select></label>
      <label>Nội dung <input {...field('title')} /></label>
      <label>Ngày <input type="date" {...field('date')} /></label>
      <label>Từ <input type="time" {...field('startTime')} /></label>
      <label>Đến <input type="time" {...field('endTime')} /></label>
      <label>Lặp hằng tuần, số tuần (1 là không lặp, tối đa 12) <input type="number" min="1" max="12" {...field('repeatWeeks')} /></label>
      <button type="submit" disabled={submitting}>Đặt phòng</button>
      {conflictInfo && (
        <div className="conflict-box" role="alert">
          <p className="conflict-title">{conflictInfo.error}</p>
          <p className="conflict-dates">
            Ngày bị trùng: {conflictInfo.conflicts.map(formatDate).join(', ')}
          </p>
          <div className="conflict-actions">
            {conflictInfo.availableCount > 0 && (
              <button
                type="button"
                className="btn-primary"
                disabled={submitting}
                onClick={() => sendBooking(true)}
              >
                Đặt các tuần còn trống ({conflictInfo.availableCount} buổi)
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              disabled={submitting}
              onClick={() => {
                setConflictInfo(null);
                setMessage('Đã hủy thao tác đặt chuỗi.');
              }}
            >
              Thôi
            </button>
          </div>
        </div>
      )}
      {message && <p className="form-message">{message}</p>}
    </form>
  );
}
