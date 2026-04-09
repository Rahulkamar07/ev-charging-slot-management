// ============================================================
// EV Charging Slot Management — React (CDN, no build step)
// Pages: Home → Search → Details → Update → Success / Failure
// ============================================================
const { useState, useEffect } = React;

// ── Helpers ──────────────────────────────────────────────────
function statusBadge(status) {
  const cls = {
    Pending: 'badge badge-pending',
    Confirmed: 'badge badge-confirmed',
    Completed: 'badge badge-completed',
    Cancelled: 'badge badge-cancelled'
  }[status] || 'badge';
  return React.createElement('span', { className: cls }, status);
}

// ── Navbar ────────────────────────────────────────────────────
function Navbar({ page, setPage }) {
  const links = [
    { id: 'home',   label: '🏠 Home' },
    { id: 'search', label: '🔍 Search Booking' },
  ];
  return React.createElement('nav', { className: 'navbar' },
    React.createElement('div', { className: 'nav-brand', onClick: () => setPage('home') }, '⚡ EV Slot Manager'),
    React.createElement('div', { className: 'nav-links' },
      links.map(l =>
        React.createElement('button', {
          key: l.id,
          className: 'nav-btn' + (page === l.id ? ' active' : ''),
          onClick: () => setPage(l.id)
        }, l.label)
      )
    )
  );
}

// ── HOME PAGE ─────────────────────────────────────────────────
function HomePage({ setPage }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bookings', { credentials: 'include' })
      .then(r => r.json())
      .then(data => { setBookings(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'Pending').length,
    confirmed: bookings.filter(b => b.status === 'Confirmed').length,
    completed: bookings.filter(b => b.status === 'Completed').length,
  };

  return React.createElement('div', null,
    // Hero
    React.createElement('div', { className: 'hero' },
      React.createElement('h1', null, 'EV Charging Slot Management'),
      React.createElement('p', null, 'Digital Application Development Case Study — VIT Vellore'),
      React.createElement('div', { className: 'hero-cards' },
        React.createElement('div', { className: 'hero-card' },
          React.createElement('div', { className: 'icon' }, '📋'),
          React.createElement('h3', null, stats.total),
          React.createElement('p', null, 'Total Bookings')
        ),
        React.createElement('div', { className: 'hero-card' },
          React.createElement('div', { className: 'icon' }, '⏳'),
          React.createElement('h3', null, stats.pending),
          React.createElement('p', null, 'Pending')
        ),
        React.createElement('div', { className: 'hero-card' },
          React.createElement('div', { className: 'icon' }, '✅'),
          React.createElement('h3', null, stats.confirmed),
          React.createElement('p', null, 'Confirmed')
        ),
        React.createElement('div', { className: 'hero-card' },
          React.createElement('div', { className: 'icon' }, '🏁'),
          React.createElement('h3', null, stats.completed),
          React.createElement('p', null, 'Completed')
        )
      ),
      React.createElement('button', { className: 'btn btn-primary', id: 'go-search-btn', onClick: () => setPage('search') }, '🔍 Search & Manage Booking')
    ),

    // All records table with navigation links
    React.createElement('div', { className: 'main' },
      React.createElement('div', { className: 'card' },
        React.createElement('div', { className: 'card-title' }, '📄 All Sample Records'),
        loading
          ? React.createElement('p', { style: { color: '#888' } }, 'Loading…')
          : React.createElement('div', { className: 'table-wrap' },
              React.createElement('table', null,
                React.createElement('thead', null,
                  React.createElement('tr', null,
                    React.createElement('th', null, 'Booking ID'),
                    React.createElement('th', null, 'Name'),
                    React.createElement('th', null, 'Phone'),
                    React.createElement('th', null, 'Station'),
                    React.createElement('th', null, 'Slot'),
                    React.createElement('th', null, 'Arrival'),
                    React.createElement('th', null, 'Status')
                  )
                ),
                React.createElement('tbody', null,
                  bookings.map(b =>
                    React.createElement('tr', { key: b._id },
                      React.createElement('td', null, React.createElement('strong', { style: { color: '#00d4ff' } }, b.bookingId)),
                      React.createElement('td', null, b.userName),
                      React.createElement('td', null, b.phone),
                      React.createElement('td', null, b.stationName),
                      React.createElement('td', null, '#' + b.slotNumber),
                      React.createElement('td', null, b.arrivalTime),
                      React.createElement('td', null, statusBadge(b.status))
                    )
                  )
                )
              )
            )
      ),
      React.createElement('div', { className: 'card', style: { background: 'rgba(123,47,255,0.08)', borderColor: 'rgba(123,47,255,0.3)' } },
        React.createElement('div', { className: 'card-title' }, '📌 How to Use'),
        React.createElement('ol', { style: { paddingLeft: '20px', lineHeight: '2', color: '#bbb', fontSize: '0.92rem' } },
          React.createElement('li', null, 'Go to Search Booking from the navbar.'),
          React.createElement('li', null, 'Enter your Booking ID and 10-digit Phone Number.'),
          React.createElement('li', null, 'Your booking details will be displayed if found.'),
          React.createElement('li', null, 'Click Edit to update permitted fields (Vehicle No. & Arrival Time).'),
          React.createElement('li', null, 'Updates are blocked for Completed or Cancelled bookings.')
        )
      )
    )
  );
}

// ── SEARCH PAGE (Input Form) ──────────────────────────────────
function SearchPage({ setPage, setBookingResult }) {
  const [form, setForm] = useState({ bookingId: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  // CLIENT-SIDE VALIDATION using JavaScript
  function validate() {
    const errs = {};
    if (!form.bookingId.trim()) errs.bookingId = 'Booking ID is required.';
    if (!form.phone.trim())     errs.phone = 'Phone number is required.';
    else if (!/^\d{10}$/.test(form.phone)) errs.phone = 'Phone must be exactly 10 digits.';
    return errs;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
    setServerError('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    fetch(`/api/search?bookingId=${encodeURIComponent(form.bookingId.trim())}&phone=${encodeURIComponent(form.phone.trim())}`, {
      credentials: 'include'
    })
      .then(r => r.json())
      .then(data => {
        setLoading(false);
        if (data.success) {
          setBookingResult(data.booking);
          setPage('details');
        } else {
          setServerError(data.error || 'Record not found.');
          setBookingResult(null);
          setPage('failure');
        }
      })
      .catch(() => {
        setLoading(false);
        setServerError('Could not connect to server. Please try again.');
      });
  }

  return React.createElement('div', { className: 'main' },
    React.createElement('div', { className: 'page-title' }, '🔍 Search Booking'),
    React.createElement('p', { className: 'page-sub' }, 'Enter two unique identifiers to retrieve your booking record.'),

    serverError && React.createElement('div', { className: 'alert alert-error' }, '⚠ ', serverError),

    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-title' }, '🆔 Booking Lookup Form'),
      React.createElement('form', { onSubmit: handleSubmit, noValidate: true },
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'bookingId' }, 'Booking ID *'),
            React.createElement('input', {
              id: 'bookingId', name: 'bookingId', type: 'text',
              placeholder: 'e.g. BK001', value: form.bookingId, onChange: handleChange,
              style: errors.bookingId ? { borderColor: '#ff5050' } : {}
            }),
            errors.bookingId && React.createElement('span', { className: 'field-note red' }, errors.bookingId)
          ),
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'phone' }, 'Phone Number *'),
            React.createElement('input', {
              id: 'phone', name: 'phone', type: 'tel',
              placeholder: '10-digit number', value: form.phone, onChange: handleChange,
              style: errors.phone ? { borderColor: '#ff5050' } : {}
            }),
            errors.phone
              ? React.createElement('span', { className: 'field-note red' }, errors.phone)
              : React.createElement('span', { className: 'field-note' }, 'Must be exactly 10 digits')
          )
        ),
        React.createElement('div', { className: 'btn-row' },
          React.createElement('button', {
            id: 'search-submit-btn', type: 'submit', className: 'btn btn-primary', disabled: loading
          }, loading ? '⏳ Searching…' : '🔍 Search')
        )
      )
    ),

    // Sample data hint
    React.createElement('div', { className: 'card', style: { background: 'rgba(0,212,255,0.04)', borderColor: 'rgba(0,212,255,0.2)' } },
      React.createElement('div', { className: 'card-title' }, '💡 Sample Test Data'),
      React.createElement('div', { className: 'table-wrap' },
        React.createElement('table', null,
          React.createElement('thead', null,
            React.createElement('tr', null,
              React.createElement('th', null, 'Booking ID'),
              React.createElement('th', null, 'Phone'),
              React.createElement('th', null, 'Status'),
              React.createElement('th', null, 'Update Allowed?')
            )
          ),
          React.createElement('tbody', null,
            [
              { id: 'BK001', phone: '9876543210', status: 'Pending',   allowed: '✅ Yes' },
              { id: 'BK002', phone: '9123456780', status: 'Confirmed', allowed: '✅ Yes' },
              { id: 'BK003', phone: '9000011111', status: 'Completed', allowed: '❌ No (Completed)' },
              { id: 'BK004', phone: '9888877770', status: 'Cancelled', allowed: '❌ No (Cancelled)' },
            ].map(row =>
              React.createElement('tr', { key: row.id },
                React.createElement('td', null, React.createElement('strong', { style: { color: '#00d4ff' } }, row.id)),
                React.createElement('td', null, row.phone),
                React.createElement('td', null, statusBadge(row.status)),
                React.createElement('td', null, row.allowed)
              )
            )
          )
        )
      )
    )
  );
}

// ── DETAILS PAGE ──────────────────────────────────────────────
function DetailsPage({ booking, setPage, setEditTarget }) {
  if (!booking) { setPage('search'); return null; }

  const canEdit = booking.status === 'Pending' || booking.status === 'Confirmed';

  return React.createElement('div', { className: 'main' },
    React.createElement('div', { className: 'page-title' }, '📋 Booking Details'),
    React.createElement('p', { className: 'page-sub' }, 'Record found. Review the details below.'),

    !canEdit && React.createElement('div', { className: 'alert alert-warn' },
      '⚠ This booking is ', React.createElement('strong', null, booking.status),
      '. Updates are not permitted as per business rules.'
    ),

    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-title' }, '🆔 Record'),
      React.createElement('div', { className: 'detail-grid' },
        [
          { label: 'Booking ID',     value: booking.bookingId,     editable: false },
          { label: 'Status',         value: statusBadge(booking.status), editable: false },
          { label: 'User Name',      value: booking.userName,      editable: false },
          { label: 'Phone',          value: booking.phone,         editable: false },
          { label: 'Station Name',   value: booking.stationName,   editable: false },
          { label: 'Location',       value: booking.location,      editable: false },
          { label: 'Slot Number',    value: '#' + booking.slotNumber, editable: false },
          { label: 'Vehicle Number', value: booking.vehicleNumber, editable: true },
          { label: 'Arrival Time',   value: booking.arrivalTime,   editable: true },
        ].map(item =>
          React.createElement('div', { className: 'detail-item', key: item.label, style: item.editable ? { borderLeft: '3px solid #7b2fff' } : {} },
            React.createElement('div', { className: 'detail-label' },
              item.editable ? '✏ ' + item.label + ' (editable)' : '🔒 ' + item.label
            ),
            React.createElement('div', { className: 'detail-value' }, item.value)
          )
        )
      )
    ),

    React.createElement('div', { className: 'btn-row' },
      canEdit && React.createElement('button', {
        id: 'edit-btn', className: 'btn btn-primary',
        onClick: () => { setEditTarget(booking); setPage('update'); }
      }, '✏ Edit Booking'),
      React.createElement('button', { className: 'btn btn-secondary', onClick: () => setPage('search') }, '← Back to Search')
    )
  );
}

// ── UPDATE PAGE ───────────────────────────────────────────────
function UpdatePage({ booking, setPage, setBookingResult, setResultMsg }) {
  if (!booking) { setPage('search'); return null; }

  const [form, setForm] = useState({ vehicleNumber: booking.vehicleNumber, arrivalTime: booking.arrivalTime });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // CLIENT-SIDE VALIDATION
  function validate() {
    const errs = {};
    if (!form.vehicleNumber.trim()) errs.vehicleNumber = 'Vehicle number is required.';
    else if (!/^[A-Z]{2}\d{2}[A-Z]{2}\d{4}$/.test(form.vehicleNumber.trim()))
      errs.vehicleNumber = 'Invalid format. Must match: TN07AB1234';
    if (!form.arrivalTime.trim()) errs.arrivalTime = 'Arrival time is required.';
    return errs;
  }

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    fetch(`/api/update/${booking.bookingId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ vehicleNumber: form.vehicleNumber.trim(), arrivalTime: form.arrivalTime.trim() })
    })
      .then(r => r.json())
      .then(data => {
        setLoading(false);
        if (data.success) {
          setBookingResult(data.booking);
          setResultMsg({ type: 'success', text: data.message, booking: data.booking });
          setPage('success');
        } else {
          setResultMsg({ type: 'failure', text: data.error });
          setPage('failure');
        }
      })
      .catch(() => {
        setLoading(false);
        setResultMsg({ type: 'failure', text: 'Could not connect to server.' });
        setPage('failure');
      });
  }

  return React.createElement('div', { className: 'main' },
    React.createElement('div', { className: 'page-title' }, '✏ Update Booking'),
    React.createElement('p', { className: 'page-sub' }, 'Only permitted fields can be edited. Other fields are locked.'),

    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-title' }, '🔒 Non-Editable Fields (Business Rule)'),
      React.createElement('div', { className: 'form-row' },
        [
          { label: 'Booking ID',   value: booking.bookingId },
          { label: 'Station Name', value: booking.stationName },
          { label: 'User Name',    value: booking.userName },
          { label: 'Slot Number',  value: '#' + booking.slotNumber },
        ].map(f =>
          React.createElement('div', { className: 'form-group', key: f.label },
            React.createElement('label', null, f.label),
            React.createElement('input', { type: 'text', value: f.value, disabled: true })
          )
        )
      )
    ),

    React.createElement('div', { className: 'card' },
      React.createElement('div', { className: 'card-title' }, '✏ Editable Fields'),
      React.createElement('form', { onSubmit: handleSubmit, noValidate: true },
        React.createElement('div', { className: 'form-row' },
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'vehicleNumber' }, 'Vehicle Number *'),
            React.createElement('input', {
              id: 'vehicleNumber', name: 'vehicleNumber', type: 'text',
              placeholder: 'e.g. TN07AB1234', value: form.vehicleNumber, onChange: handleChange,
              style: errors.vehicleNumber ? { borderColor: '#ff5050' } : {}
            }),
            errors.vehicleNumber
              ? React.createElement('span', { className: 'field-note red' }, errors.vehicleNumber)
              : React.createElement('span', { className: 'field-note' }, 'Format: TN07AB1234 (2 letters, 2 digits, 2 letters, 4 digits)')
          ),
          React.createElement('div', { className: 'form-group' },
            React.createElement('label', { htmlFor: 'arrivalTime' }, 'Arrival Time *'),
            React.createElement('input', {
              id: 'arrivalTime', name: 'arrivalTime', type: 'text',
              placeholder: 'e.g. 03:30 PM', value: form.arrivalTime, onChange: handleChange,
              style: errors.arrivalTime ? { borderColor: '#ff5050' } : {}
            }),
            errors.arrivalTime && React.createElement('span', { className: 'field-note red' }, errors.arrivalTime)
          )
        ),
        React.createElement('div', { className: 'btn-row' },
          React.createElement('button', { id: 'update-submit-btn', type: 'submit', className: 'btn btn-success', disabled: loading },
            loading ? '⏳ Updating…' : '💾 Save Changes'
          ),
          React.createElement('button', { type: 'button', className: 'btn btn-secondary', onClick: () => setPage('details') },
            '← Back'
          )
        )
      )
    )
  );
}

// ── SUCCESS PAGE ──────────────────────────────────────────────
function SuccessPage({ resultMsg, setPage }) {
  return React.createElement('div', { className: 'main' },
    React.createElement('div', { className: 'result-page success' },
      React.createElement('div', { className: 'result-icon' }, '✅'),
      React.createElement('h2', null, 'Operation Successful!'),
      React.createElement('p', null, resultMsg ? resultMsg.text : 'The booking was updated successfully.'),
      resultMsg && resultMsg.booking && React.createElement('div', { className: 'card', style: { textAlign: 'left', maxWidth: 500, margin: '0 auto 24px' } },
        React.createElement('div', { className: 'card-title' }, 'Updated Record'),
        React.createElement('div', { className: 'detail-grid' },
          [
            { label: 'Booking ID',     value: resultMsg.booking.bookingId },
            { label: 'Vehicle Number', value: resultMsg.booking.vehicleNumber },
            { label: 'Arrival Time',   value: resultMsg.booking.arrivalTime },
            { label: 'Status',         value: resultMsg.booking.status },
          ].map(f =>
            React.createElement('div', { className: 'detail-item', key: f.label },
              React.createElement('div', { className: 'detail-label' }, f.label),
              React.createElement('div', { className: 'detail-value' }, f.value)
            )
          )
        )
      ),
      React.createElement('div', { className: 'btn-row', style: { justifyContent: 'center' } },
        React.createElement('button', { className: 'btn btn-primary', onClick: () => setPage('home') }, '🏠 Go to Home'),
        React.createElement('button', { className: 'btn btn-secondary', onClick: () => setPage('search') }, '🔍 Search Again')
      )
    )
  );
}

// ── FAILURE PAGE ──────────────────────────────────────────────
function FailurePage({ resultMsg, setPage }) {
  return React.createElement('div', { className: 'main' },
    React.createElement('div', { className: 'result-page failure' },
      React.createElement('div', { className: 'result-icon' }, '❌'),
      React.createElement('h2', null, 'Operation Failed'),
      React.createElement('p', null, resultMsg ? resultMsg.text : 'The record was not found or the update is not permitted.'),
      React.createElement('div', { className: 'alert alert-error', style: { maxWidth: 480, margin: '0 auto 24px', textAlign: 'left' } },
        '⚠ ', resultMsg ? resultMsg.text : 'Unknown error.'
      ),
      React.createElement('div', { className: 'btn-row', style: { justifyContent: 'center' } },
        React.createElement('button', { className: 'btn btn-primary', onClick: () => setPage('search') }, '🔍 Try Again'),
        React.createElement('button', { className: 'btn btn-secondary', onClick: () => setPage('home') }, '🏠 Go to Home')
      )
    )
  );
}

// ── ROOT APP ──────────────────────────────────────────────────
function App() {
  const [page, setPage] = useState('home');
  const [bookingResult, setBookingResult] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [resultMsg, setResultMsg] = useState(null);

  function renderPage() {
    switch (page) {
      case 'home':    return React.createElement(HomePage,    { setPage });
      case 'search':  return React.createElement(SearchPage,  { setPage, setBookingResult });
      case 'details': return React.createElement(DetailsPage, { booking: bookingResult, setPage, setEditTarget });
      case 'update':  return React.createElement(UpdatePage,  { booking: editTarget, setPage, setBookingResult, setResultMsg });
      case 'success': return React.createElement(SuccessPage, { resultMsg, setPage });
      case 'failure': return React.createElement(FailurePage, { resultMsg, setPage });
      default:        return React.createElement(HomePage,    { setPage });
    }
  }

  return React.createElement('div', null,
    React.createElement(Navbar, { page, setPage }),
    renderPage(),
    React.createElement('div', { className: 'footer' },
      'VIT Vellore — Full Stack Lab | Rahul Kumar Amar (25MCS0036) | EV Charging Slot Management'
    )
  );
}

ReactDOM.render(React.createElement(App), document.getElementById('root'));
