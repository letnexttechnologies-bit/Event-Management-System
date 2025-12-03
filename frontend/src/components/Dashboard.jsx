// src/components/Dashboard.jsx
import React, { useState, useMemo, useEffect } from "react";
import "../styles/Dashboard.css";
import {
  createEvent as apiCreateEvent,
  fetchEvents,
  updateEvent as apiUpdateEvent,
  deleteEvent as apiDeleteEvent,
} from "../services/eventService";
import {
  Calendar,
  Clock,
  DollarSign,
  Heart,
  MapPin,
  Tag,
  X,
  Eye,
  Edit2,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  Plus,
  Download,
  Users,
  AlertCircle,
  Save,
  Check,
} from "lucide-react";

/* ---------------------------
   Data & helpers
   --------------------------- */

const PACKAGE_PRICES = {
  gold: 41500,
  platinum: 83000,
  diamond: 166000,
};

const COLOR_GRADIENT = {
  pink: "linear-gradient(135deg, #f43f5e, #ec4899, #d946ef)",
  orange: "linear-gradient(135deg, #f59e0b, #ef4444, #f97316)",
  blue: "linear-gradient(135deg, #6366f1, #3b82f6, #06b6d4)",
  purple: "linear-gradient(135deg, #7c3aed, #c084fc, #a855f7)",
  green: "linear-gradient(135deg, #10b981, #22c55e, #84cc16)",
};

function formatAmount(num) {
  const n = Number(num);
  if (num == null || Number.isNaN(n)) return num == null ? "" : String(num);
  if (!Number.isFinite(n)) return String(n);
  if (Math.abs(n) >= 100000) {
    const l = n / 100000;
    return `${+l.toFixed(2)}`.replace(/\.00$/, "") + "L";
  }
  if (Math.abs(n) >= 1000) {
    const k = n / 1000;
    return `${+k.toFixed(1)}`.replace(/\.0$/, "") + "K";
  }
  return String(n);
}

function parseValue(s) {
  if (!s && s !== 0) return 0;
  const str = String(s).toUpperCase().trim();
  if (str.endsWith("L")) return parseFloat(str.replace("L", "")) * 100000;
  if (str.endsWith("K")) return parseFloat(str.replace("K", "")) * 1000;
  return parseFloat(str) || 0;
}

function csvSafe(v) {
  if (v == null) return "";
  const s = String(v).replaceAll('"', '""');
  if (s.includes(",") || s.includes("\n")) return `"${s}"`;
  return s;
}

/* helper: determine start of today (00:00 local) */
const startOfToday = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};

/* completed判断: eventDate < startOfToday() => completed (so visible on event date, removed next day) */
const isEventCompletedByDate = (event) => {
  if (!event || !event.date) return false;
  const d = new Date(event.date);
  if (isNaN(d)) return false;
  d.setHours(0, 0, 0, 0);
  return d < startOfToday();
};

/* ---------------------------
   Main Dashboard component
   --------------------------- */

const Dashboard = () => {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("date"); // date | price | title
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState(null);

  /* Load events from backend on mount */
  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const res = await fetchEvents();
      // Normalize id for frontend but keep _id also
      const normalized = (res.data || []).map((e) => ({
        ...e,
        id: e._id || e.id,
      }));
      setEvents(normalized);
    } catch (err) {
      console.error(err);
      showToast("❌ Failed to load events");
    }
  };

  /* ----------------------------
     DAILY REMINDER POPUPS
     (from 7 days before until event day)
     ---------------------------- */
  useEffect(() => {
    if (!events || events.length === 0) return;

    const today = new Date();
    const todayStr = today.toDateString();

    const lastShown = localStorage.getItem("reminderLastShown");
    if (lastShown && lastShown === todayStr) {
      return;
    }

    const upcoming = events.filter((event) => {
      if (!event.date) return false;
      const eventDate = new Date(event.date);
      if (isNaN(eventDate)) return false;
      const diffDays = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    });

    if (upcoming.length > 0) {
      const first = upcoming[0];
      const eventDate = new Date(first.date);
      const diffDays = Math.ceil((eventDate - today) / (1000 * 60 * 60 * 24));
      const whenText = diffDays === 0 ? "today" : `in ${diffDays} day(s)`;
      alert(`⏰ Upcoming Event Reminder:\n"${first.title}" is ${whenText}.`);
      localStorage.setItem("reminderLastShown", todayStr);
    }
  }, [events]);

  // totals
  const totals = useMemo(() => {
    const total = events.length;

    const upcoming = events.filter((e) => {
      const d = new Date(e.date);
      return !isNaN(d) && d > new Date();
    }).length;

    // completed determined by date (event date < start of today)
    const completed = events.filter((e) => isEventCompletedByDate(e)).length;

    const revenue = events.map((e) => parseValue(e.cost)).reduce((a, b) => a + b, 0);

    const pending = events.filter((e) => e.status === "pending").length;

    return {
      total,
      upcoming,
      completed,
      revenue: "₹" + formatAmount(revenue),
      pending,
    };
  }, [events]);

  // helper: frontend-only remove completed events from UI list
  const removeCompletedFromUI = () => {
    setEvents((prev) => prev.filter((ev) => !isEventCompletedByDate(ev)));
  };

  // filtered results with search and filter
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    // exclude completed events (frontend-only). completed = eventDate < startOfToday()
    let res = events.filter((e) => {
      if (isEventCompletedByDate(e)) return false;
      return activeFilter === "all" ? true : e.type === activeFilter;
    });

    if (q) {
      res = res.filter(
        (e) =>
          (e.title || "").toLowerCase().includes(q) ||
          (e.customerName || "").toLowerCase().includes(q) ||
          (e.venue || "").toLowerCase().includes(q) ||
          (e.customerEmail || "").toLowerCase().includes(q)
      );
    }

    if (sortBy === "title")
      res = [...res].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    else if (sortBy === "price")
      res = [...res].sort((a, b) => parseValue(a.cost) - parseValue(b.cost));
    else if (sortBy === "date")
      res = [...res].sort((a, b) => new Date(a.date) - new Date(b.date));

    return res;
  }, [events, query, activeFilter, sortBy]);

  /* Pagination */
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  /* CRUD actions */

  // Create event -> send to backend -> reload list
  const addEvent = async (payload) => {
    const totalAmount = payload.totalAmount;

    const apiPayload = {
      title:
        payload.title ||
        `${payload.customerName}'s ${payload.type.charAt(0).toUpperCase() + payload.type.slice(1)} Event`,
      type: payload.type,
      date: payload.date,
      venue: payload.venue,
      package: payload.packageLabel,
      status: payload.status,
      cost: formatAmount(totalAmount),
      color: payload.color,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail,
      customerAddress: payload.customerAddress,
      notes: payload.notes,
      services: payload.servicesSelected,
    };

    try {
      await apiCreateEvent(apiPayload);
      showToast("🎉 Event created successfully!");
      await loadEvents();
    } catch (err) {
      console.error(err);
      showToast("❌ Failed to create event");
    }
  };

  // ✅ Backend + frontend update
  const updateEvent = async (updated) => {
    try {
      const id = updated._id || updated.id;
      if (!id) {
        showToast("❌ Cannot update: missing ID");
        return;
      }

      await apiUpdateEvent(id, updated);

      setEvents((prev) =>
        prev.map((e) => (e._id === id || e.id === id ? { ...e, ...updated, id: e.id || id } : e))
      );

      setSelectedEvent((s) => (s && (s._id === id || s.id === id) ? { ...s, ...updated } : s));

      // small delay for UX, then remove completed (frontend-only) if any exist
      setTimeout(() => {
        removeCompletedFromUI();
      }, 400);

      showToast("✅ Event updated successfully!");
    } catch (err) {
      console.error(err);
      showToast("❌ Failed to update event");
    }
  };

  // ✅ Backend + frontend delete
  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) return;

    try {
      await apiDeleteEvent(id);

      setEvents((prev) => prev.filter((e) => e._id !== id && e.id !== id));

      if (selectedEvent && (selectedEvent._id === id || selectedEvent.id === id)) {
        setSelectedEvent(null);
      }

      showToast("🗑 Event deleted successfully!");
    } catch (err) {
      console.error(err);
      showToast("❌ Failed to delete event");
    }
  };

  function showToast(text, ms = 3000) {
    setToast(text);
    setTimeout(() => setToast(null), ms);
  }

  const exportCSV = () => {
    const header = ["Title", "Type", "Date", "Venue", "Package", "Status", "Cost", "Client", "Email", "Phone"];
    const rows = events.map((e) => [
      csvSafe(e.title),
      e.type,
      e.date,
      csvSafe(e.venue),
      e.package,
      e.status,
      e.cost,
      csvSafe(e.customerName),
      e.customerEmail,
      e.customerPhone,
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `events_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("📊 CSV exported successfully!");
  };
const handleGenerateBillFor = (event) => {
  // Convert package label → package price
  const PACKAGE_PRICES = {
    Gold: 41500,
    Platinum: 83000,
    Diamond: 166000,
  };

  const packagePrice = PACKAGE_PRICES[event.package] || 0;

  // Additional services prices
  const SERVICE_PRICES = {
    Decoration: 5000,
    Photography: 8000,
    Videography: 7000,
    Catering: 10000,
    Lighting: 3500,
    Music: 6000,
    Flowers: 4500,
  };

  // Services selected (array)
  const selectedServices = event.services || [];

  // Build invoice items table
  const itemList = [];

  // Add PACKAGE
  itemList.push({
    description: `${event.package} Package`,
    unitPrice: packagePrice,
    qty: 1,
    total: packagePrice,
  });

  // Add SERVICES (each as separate line)
  selectedServices.forEach((service) => {
    const price = SERVICE_PRICES[service] || 0;

    itemList.push({
      description: service,
      unitPrice: price,
      qty: 1,
      total: price,
    });
  });

  // Add EXTRA CHARGES if present
  const extraCharge = Number(event.extraCharges || 0);

  if (extraCharge > 0) {
    itemList.push({
      description: "Extra Charges",
      unitPrice: extraCharge,
      qty: 1,
      total: extraCharge,
    });
  }

  // Subtotal
  const subtotal = itemList.reduce((sum, item) => sum + item.total, 0);

  // Tax (optional)
  const taxPercent = 0; // change to 18 if needed
  const taxAmount = (subtotal * taxPercent) / 100;

  const finalTotal = subtotal + taxAmount;

  const invoicePayload = {
    clientName: event.customerName,
    clientCompany: event.venue,
    clientAddress: event.customerAddress || "Tamil Nadu, India",

    invoiceNo: Math.floor(Math.random() * 90000) + 10000,
    date: new Date().toLocaleDateString("en-GB"),
    dueDate: new Date().toLocaleDateString("en-GB"),

    items: itemList,

    subtotal,
    tax: taxPercent,
    total: finalTotal,
  };

  fetch("http://localhost:8000/api/generate-invoice", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(invoicePayload),
  })
    .then((res) => res.blob())
    .then((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Invoice_${event.title}.pdf`;
      a.click();
    })
    .catch(() => showToast("❌ Failed to generate bill"));
};

  return (
    <section className="dashboard-wrap">
      <DashboardHeader 
  onCreate={() => setShowCreate(true)} 
  onExport={exportCSV} 
/>

      <div className="container">
        <SummaryCards totals={totals} />

        <div className="controls-row">
          <div className="search-box glass">
            <Search size={18} className="search-icon" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title, client, venue or email..." className="search-input" />
            {query && (
              <button className="clear-btn" onClick={() => setQuery("")}>
                <X size={16} />
              </button>
            )}
          </div>

          <div className="filters-right">
            <select
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value);
                setPage(1);
              }}
              className="filter-select glass"
            >
              <option value="all">All Events</option>
              <option value="wedding">Weddings</option>
              <option value="birthday">Birthdays</option>
              <option value="corporate">Corporate</option>
              <option value="other">Other</option>
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select glass">
              <option value="date">Sort by date</option>
              <option value="price">Sort by price</option>
              <option value="title">Sort by title</option>
            </select>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="filter-select glass"
            >
              <option value={6}>6 per page</option>
              <option value={9}>9 per page</option>
              <option value={12}>12 per page</option>
            </select>
          </div>
        </div>

        <div className="event-grid">
          {pageItems.map((ev) => (
         <EventCard
  key={ev._id || ev.id}
  event={ev}
  onView={() => setSelectedEvent(ev)}
  onDelete={() => deleteEvent(ev._id || ev.id)}
  onGenerate={() => handleGenerateBillFor(ev)}
/>
      ))}
          {pageItems.length === 0 && (
            <div className="empty-state glass">
              <div className="empty-icon">📅</div>
              <h3>No events found</h3>
              <p>Try adjusting your search or filters</p>
              <button className="create-btn" onClick={() => setShowCreate(true)}>
                <Plus size={16} /> Create Event
              </button>
            </div>
          )}
        </div>

        {filtered.length > 0 && (
          <div className="pager">
            <div className="pager-left">
              <span className="page-info">
                Showing {Math.min(pageItems.length, pageSize)} of {filtered.length} events
              </span>
            </div>
            <div className="pager-right">
              <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft size={16} />
              </button>
              <span className="page-numbers">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </span>
              <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {selectedEvent && (
        <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} onUpdate={updateEvent} onDelete={() => deleteEvent(selectedEvent._id || selectedEvent.id)} />
      )}

      {showCreate && (
        <CreateEditModal
          onClose={() => setShowCreate(false)}
          onSubmit={async (payload) => {
            await addEvent(payload);
            setShowCreate(false);
          }}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </section>
  );
};

export default Dashboard;

/* ---------------------------
   Presentational Components
   --------------------------- */

const DashboardHeader = ({ onCreate, onExport }) => (
  <header className="dashboard-header">
    <div className="container header-inner">
      <div className="header-left">
        <div className="header-logo">✨</div>
        <div>
          <h1 className="header-title">Event Dashboard</h1>
          <p className="header-sub">Manage weddings, birthdays & corporate events</p>
        </div>
      </div>

     <div className="header-right">

  <button className="header-action glass" onClick={onExport}>
    <Download size={16} /> Export
  </button>
  <button className="create-btn primary" onClick={onCreate}>
    <Plus size={18} /> Create Event
  </button>
</div>
    </div>
  </header>
);

const SummaryCards = ({ totals }) => (
  <div className="summary-cards">
    <SummaryCard icon={<Clock size={20} />} label="Upcoming" value={totals.upcoming} color="green" />
    <SummaryCard icon={<DollarSign size={20} />} label="Revenue" value={totals.revenue} color="purple" />
    <SummaryCard icon={<AlertCircle size={20} />} label="Pending" value={totals.pending} color="orange" />
    {/* Completed card - placed last (option C) */}
    <SummaryCard icon={<Check size={20} />} label="Completed" value={totals.completed} color="blue" />
  </div>
);

const SummaryCard = ({ icon, label, value, color }) => (
  <div className={`summary-item glass ${color}`}>
    <div className="summary-icon">{icon}</div>
    <div className="summary-meta">
      <div className="summary-label">{label}</div>
      <div className="summary-value">{value}</div>
    </div>
  </div>
);

const EventCard = ({ event, onView, onDelete, onGenerate }) => {
  const headerStyle = {
    background: COLOR_GRADIENT[event.color] || COLOR_GRADIENT.blue,
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      confirmed: { label: "Confirmed", cls: "confirmed" },
      pending: { label: "Pending", cls: "pending" },
      cancelled: { label: "Cancelled", cls: "cancelled" },
    };
    const config = statusConfig[status] || statusConfig.pending;
    return <span className={`status-badge ${config.cls}`}>{config.label}</span>;
  };

  return (
    <article className="event-card glass">
      <div className="event-header" style={headerStyle}>
        <div className="event-header-content">
          <div className="event-icon">🎉</div>
          <div className="event-title-section">
            <h3 className="event-title">{event.title}</h3>
            <div className="event-type">{(event.type || "").charAt(0).toUpperCase() + (event.type || "").slice(1)}</div>
          </div>
        </div>
        {getStatusBadge(event.status)}
      </div>

      <div className="event-body">
        <ul className="event-meta">
          <li>
            <Calendar size={16} />
            <span>{event.date}</span>
          </li>
          <li>
            <MapPin size={16} />
            <span>{event.venue}</span>
          </li>
          <li>
            <Tag size={16} />
            <span className="pkg-badge">{event.package} Package</span>
          </li>
          <li>
            <Users size={16} />
            <span>{event.customerName}</span>
          </li>
          <li>
            <Heart size={16} />
            <span className="services-truncate">{event.services?.slice(0, 3).join(", ") || "No services"}</span>
          </li>
        </ul>

        <div className="event-footer">
          <div className="total-cost">
            Total <strong>₹{event.cost}</strong>
          </div>
          <div className="event-actions">
  <button className="view-btn" onClick={onView}>
    <Eye size={14} /> View Details
  </button>

  <button
    className="view-btn"
    style={{ background: "#0ea5e9", color: "white", marginLeft: "6px" }}
    onClick={(e) => {
      e.stopPropagation();
      onGenerate();
    }}
  >
    <Download size={14} /> Bill
  </button>

  <button className="icon-btn danger" onClick={onDelete} title="Delete">
    <Trash2 size={14} />
  </button>
</div>
        </div>
      </div>
    </article>
  );
};

/* ---------------------------
   EventModal (BIG)
   --------------------------- */

const EventModal = ({ event, onClose, onUpdate, onDelete }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);

  const servicesPrices = {
    Decoration: 5000,
    Photography: 8000,
    Videography: 7000,
    Catering: 10000,
    Lighting: 3500,
    Music: 6000,
    Flowers: 4500,
  };

  useEffect(() => {
    if (event) {
      const allServices = {};
      Object.keys(servicesPrices).forEach((service) => {
        allServices[service] = event.services?.includes(service) || false;
      });

      setForm({
        id: event._id || event.id,
        customerName: event.customerName || "",
        customerPhone: event.customerPhone || "",
        customerEmail: event.customerEmail || "",
        customerAddress: event.customerAddress || "",
        title: event.title || "",
        type: event.type || "wedding",
        date: event.date || "",
        venue: event.venue || "",
        packageKey: (event.package || "Gold").toLowerCase(),
        packageLabel: event.package || "Gold",
        services: allServices,
        extraCharges: 0,
        color: event.color || "blue",
        status: event.status || "pending",
        notes: event.notes || "",
      });
    }
  }, [event]);

  if (!form) return null;

  const basePrice = PACKAGE_PRICES[form.packageKey] || 0;
  const servicesTotal = Object.keys(form.services || {}).reduce((acc, k) => (form.services[k] ? acc + (servicesPrices[k] || 0) : acc), 0);
  const totalAmount = basePrice + servicesTotal + Number(form.extraCharges || 0);

  const toggleService = (service) => {
    if (editing) {
      setForm((prev) => ({
        ...prev,
        services: {
          ...prev.services,
          [service]: !prev.services[service],
        },
      }));
    }
  };

  const handlePackageChange = (packageKey) => {
    if (editing) {
      const packageLabels = {
        gold: "Gold",
        platinum: "Platinum",
        diamond: "Diamond",
      };
      setForm((prev) => ({
        ...prev,
        packageKey,
        packageLabel: packageLabels[packageKey],
      }));
    }
  };

  const handleInputChange = (field, value) => {
    if (editing) {
      setForm((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    const updatedEvent = {
      id: form.id,
      title: form.title,
      type: form.type,
      date: form.date,
      venue: form.venue,
      package: form.packageLabel,
      status: form.status,
      cost: formatAmount(totalAmount),
      color: form.color,
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerEmail: form.customerEmail,
      customerAddress: form.customerAddress,
      notes: form.notes,
      services: Object.keys(form.services).filter((service) => form.services[service]),
    };

    onUpdate(updatedEvent);
    setEditing(false);
  };

  const handleCancelEdit = () => {
    const allServices = {};
    Object.keys(servicesPrices).forEach((service) => {
      allServices[service] = event.services?.includes(service) || false;
    });

    setForm({
      id: event._id || event.id,
      customerName: event.customerName || "",
      customerPhone: event.customerPhone || "",
      customerEmail: event.customerEmail || "",
      customerAddress: event.customerAddress || "",
      title: event.title || "",
      type: event.type || "wedding",
      date: event.date || "",
      venue: event.venue || "",
      packageKey: (event.package || "Gold").toLowerCase(),
      packageLabel: event.package || "Gold",
      services: allServices,
      extraCharges: 0,
      color: event.color || "blue",
      status: event.status || "pending",
      notes: event.notes || "",
    });
    setEditing(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-glass" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header" style={{ background: COLOR_GRADIENT[form.color] }}>
          <div className="modal-title-section">
            <div className="modal-icon">🎉</div>
            <div>
              <h2>{form.title || "Event Details"}</h2>
              <p>
                {(form.type || "").charAt(0).toUpperCase() + (form.type || "").slice(1)} Event • {form.date}
              </p>
            </div>
          </div>
          <div className="modal-header-actions">
            {!editing && (
              <button className="edit-toggle-btn" onClick={() => setEditing(true)}>
                <Edit2 size={16} /> Edit Event
              </button>
            )}
          </div>
        </div>

        <form className="modal-body" onSubmit={handleSave}>
          <div className="modal-cols">
            {/* Client Information Column */}
            <div className="modal-col">
              <h3>Client Information</h3>

              <div className="form-group">
                <label>Client Name</label>
                <input value={form.customerName} disabled={!editing} onChange={(e) => handleInputChange("customerName", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input value={form.customerPhone} disabled={!editing} onChange={(e) => handleInputChange("customerPhone", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input value={form.customerEmail} disabled={!editing} onChange={(e) => handleInputChange("customerEmail", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea rows="3" value={form.customerAddress} disabled={!editing} onChange={(e) => handleInputChange("customerAddress", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Event Notes</label>
                <textarea rows="3" value={form.notes} disabled={!editing} onChange={(e) => handleInputChange("notes", e.target.value)} placeholder="Any special requirements or notes..." />
              </div>
            </div>

            {/* Event Details & Pricing Column */}
            <div className="modal-col">
              <h3>Event Details & Pricing</h3>

              <div className="form-group">
                <label>Event Title</label>
                <input value={form.title} disabled={!editing} onChange={(e) => handleInputChange("title", e.target.value)} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Event Type</label>
                  <select value={form.type} disabled={!editing} onChange={(e) => handleInputChange("type", e.target.value)}>
                    <option value="wedding">Wedding</option>
                    <option value="birthday">Birthday</option>
                    <option value="corporate">Corporate</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} disabled={!editing} onChange={(e) => handleInputChange("status", e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Venue</label>
                <input value={form.venue} disabled={!editing} onChange={(e) => handleInputChange("venue", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Event Date</label>
                <input value={form.date} disabled={!editing} onChange={(e) => handleInputChange("date", e.target.value)} placeholder="e.g. 15 Mar 2024" />
              </div>

              <div className="form-group">
                <label>Choose Package</label>
                <div className="package-grid">
                  {Object.entries(PACKAGE_PRICES).map(([key, price]) => (
                    <div key={key} className={`package-option ${form.packageKey === key ? "active" : ""} ${!editing ? "disabled" : ""}`} onClick={() => handlePackageChange(key)} role="button" tabIndex={0}>
                      <div className="package-name">{key.charAt(0).toUpperCase() + key.slice(1)}</div>
                      <div className="package-price">₹{formatAmount(price)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Additional Services</label>
                <div className="services-grid">
                  {Object.entries(servicesPrices).map(([service, price]) => (
                    <label key={service} className={`service-option ${form.services[service] ? "active" : ""} ${!editing ? "disabled" : ""}`}>
                      <input type="checkbox" checked={!!form.services[service]} disabled={!editing} onChange={() => toggleService(service)} />
                      <span className="service-name">{service}</span>
                      <span className="service-price">+₹{formatAmount(price)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Extra Charges (₹)</label>
                <input type="number" value={form.extraCharges} disabled={!editing} onChange={(e) => handleInputChange("extraCharges", Math.max(0, parseInt(e.target.value) || 0))} />
              </div>

              <div className="form-group">
                <label>Color Theme</label>
                <div className="color-picker">
                  {Object.keys(COLOR_GRADIENT).map((color) => (
                    <button key={color} type="button" className={`color-option ${form.color === color ? "active" : ""} ${!editing ? "disabled" : ""}`} style={{ background: COLOR_GRADIENT[color] }} onClick={() => editing && handleInputChange("color", color)} />
                  ))}
                </div>
              </div>

              <div className="pricing-summary">
                <div className="pricing-line">
                  <span>Base Package:</span>
                  <span>₹{formatAmount(basePrice)}</span>
                </div>
                <div className="pricing-line">
                  <span>Additional Services:</span>
                  <span>₹{formatAmount(servicesTotal)}</span>
                </div>
                <div className="pricing-line">
                  <span>Extra Charges:</span>
                  <span>₹{formatAmount(form.extraCharges)}</span>
                </div>
                <div className="pricing-total">
                  <span>Total Amount:</span>
                  <span className="total-amount">₹{formatAmount(totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-actions">
            {editing ? (
              <>
                <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    if (window.confirm("Delete this event?")) onDelete();
                  }}
                >
                  <Trash2 size={16} /> Delete Event
                </button>
                <button type="submit" className="btn-primary">
                  <Save size={16} /> Save Changes
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Close
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    if (window.confirm("Delete this event?")) onDelete();
                  }}
                >
                  <Trash2 size={16} /> Delete Event
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

/* ---------------------------
   CreateEditModal
   --------------------------- */

const CreateEditModal = ({ onClose, onSubmit }) => {
  const servicesPrices = {
    Decoration: 5000,
    Photography: 8000,
    Videography: 7000,
    Catering: 10000,
    Lighting: 3500,
    Music: 6000,
    Flowers: 4500,
  };

  const [form, setForm] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    customerAddress: "",
    title: "",
    type: "wedding",
    date: "",
    venue: "",
    packageKey: "gold",
    packageLabel: "Gold",
    services: {
      Decoration: true,
      Photography: false,
      Videography: false,
      Catering: false,
      Lighting: false,
      Music: false,
      Flowers: false,
    },
    extraCharges: 0,
    color: "pink",
    status: "pending",
    notes: "",
  });

  const basePrice = PACKAGE_PRICES[form.packageKey] || 0;
  const servicesTotal = Object.keys(form.services).reduce((acc, k) => (form.services[k] ? acc + (servicesPrices[k] || 0) : acc), 0);
  const totalAmount = basePrice + servicesTotal + Number(form.extraCharges || 0);

  const toggleService = (k) => {
    setForm((f) => ({
      ...f,
      services: { ...f.services, [k]: !f.services[k] },
    }));
  };

  const onPackageChange = (key) => {
    const labels = {
      gold: "Gold",
      platinum: "Platinum",
      diamond: "Diamond",
    };
    setForm((f) => ({
      ...f,
      packageKey: key,
      packageLabel: labels[key],
    }));
  };

  const handleInputChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submitForm = (e) => {
    e.preventDefault();
    const payload = {
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      customerEmail: form.customerEmail,
      customerAddress: form.customerAddress,
      title:
        form.title ||
        `${form.customerName}'s ${form.type.charAt(0).toUpperCase() + form.type.slice(1)} Event`,
      type: form.type,
      date: form.date,
      venue: form.venue,
      packageKey: form.packageKey,
      packageLabel: form.packageLabel,
      servicesSelected: Object.keys(form.services).filter((k) => form.services[k]),
      extraCharges: Number(form.extraCharges || 0),
      totalAmount,
      color: form.color,
      status: form.status,
      notes: form.notes,
    };
    onSubmit(payload);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content create-modal modal-glass" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="modal-header" style={{ background: COLOR_GRADIENT[form.color] }}>
          <div className="modal-title-section">
            <div className="modal-icon">⚡</div>
            <div>
              <h2>Create New Event</h2>
              <p>Fill in the details to create a new event</p>
            </div>
          </div>
          <div className="price-preview">
            <div className="preview-label">Total Estimate</div>
            <div className="preview-amount">₹{formatAmount(totalAmount)}</div>
          </div>
        </div>

        <form className="modal-body" onSubmit={submitForm}>
          <div className="modal-cols">
            <div className="modal-col">
              <h3>Client Information</h3>

              <div className="form-group">
                <label>Client Name *</label>
                <input value={form.customerName} onChange={(e) => handleInputChange("customerName", e.target.value)} required />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input value={form.customerPhone} onChange={(e) => handleInputChange("customerPhone", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input value={form.customerEmail} onChange={(e) => handleInputChange("customerEmail", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Address</label>
                <textarea rows="3" value={form.customerAddress} onChange={(e) => handleInputChange("customerAddress", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Event Notes</label>
                <textarea rows="3" value={form.notes} onChange={(e) => handleInputChange("notes", e.target.value)} placeholder="Any special requirements or notes..." />
              </div>
            </div>

            <div className="modal-col">
              <h3>Event Details</h3>

              <div className="form-group">
                <label>Event Title</label>
                <input value={form.title} onChange={(e) => handleInputChange("title", e.target.value)} placeholder="e.g. Sarah & John Wedding" />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Event Type</label>
                  <select value={form.type} onChange={(e) => handleInputChange("type", e.target.value)}>
                    <option value="wedding">Wedding</option>
                    <option value="birthday">Birthday</option>
                    <option value="corporate">Corporate</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={(e) => handleInputChange("status", e.target.value)}>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Venue</label>
                <input value={form.venue} onChange={(e) => handleInputChange("venue", e.target.value)} placeholder="e.g. Grand Palace Hotel" />
              </div>

              <div className="form-group">
                <label>Event Date</label>
                <input type="date" value={form.date} onChange={(e) => handleInputChange("date", e.target.value)} className="date-input" />
              </div>

              <div className="form-group">
                <label>Choose Package</label>
                <div className="package-grid">
                  {Object.entries(PACKAGE_PRICES).map(([key, price]) => (
                    <div key={key} className={`package-option ${form.packageKey === key ? "active" : ""}`} onClick={() => onPackageChange(key)} role="button" tabIndex={0}>
                      <div className="package-name">{key.charAt(0).toUpperCase() + key.slice(1)}</div>
                      <div className="package-price">₹{formatAmount(price)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Additional Services</label>
                <div className="services-grid">
                  {Object.entries(servicesPrices).map(([service, price]) => (
                    <label key={service} className={`service-option ${form.services[service] ? "active" : ""}`}>
                      <input type="checkbox" checked={!!form.services[service]} onChange={() => toggleService(service)} />
                      <span className="service-name">{service}</span>
                      <span className="service-price">+₹{formatAmount(price)}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Extra Charges (₹)</label>
                <input type="number" value={form.extraCharges} onChange={(e) => handleInputChange("extraCharges", e.target.value)} />
              </div>

              <div className="form-group">
                <label>Color Theme</label>
                <div className="color-picker">
                  {Object.keys(COLOR_GRADIENT).map((color) => (
                    <button key={color} type="button" className={`color-option ${form.color === color ? "active" : ""}`} style={{ background: COLOR_GRADIENT[color] }} onClick={() => handleInputChange("color", color)} />
                  ))}
                </div>
              </div>
            </div> 

          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary create-btn">
              Create Event • ₹{formatAmount(totalAmount)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
