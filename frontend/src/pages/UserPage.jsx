import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";   
import { useNavigate } from "react-router-dom";

// Import every action creator from our slice
import {
  fetchComplaints,
  createComplaint,
  closeComplaint,
  clearSuccessMsg,
  setShowModal,
  setSelected,
  setStatusFilter,
  setSearch,
} from "../features/complaint/complaintSlice";

import { FILTER_STATUSES, STATUS_STYLES, PRIORITY_DOT, CATEGORY_STYLES } from "../data/constants";
import NavItem from "../components/NavItem";
import MetricCard from "../components/MetricCard";
import NewComplaintModal from "../components/NewComplaintModal";
import DetailPanel from "../components/DetailPanel";
import ConfirmDialog from "../components/ConfirmDialog";
import Sidebar, { MenuButton } from "../components/Sidebar";
import ComplaintCard from "../components/ComplaintCard";

export default function UserPage() {
  
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
  dispatch(fetchComplaints());
}, [dispatch]);

  // Each line below is equivalent to one old useState() variable.
  const complaints    = useSelector((state) => state.complaints.list);
  const statusFilter  = useSelector((state) => state.complaints.statusFilter);
  const search        = useSelector((state) => state.complaints.search);
  const showModal     = useSelector((state) => state.complaints.showModal);
  const selected      = useSelector((state) => state.complaints.selected);
  const successMsg    = useSelector((state) => state.complaints.successMsg);

  // complaint waiting for the user to confirm closing it (null = dialog hidden)
  const [confirmClose, setConfirmClose] = useState(null);
  const [closing, setClosing] = useState(false);
  const [navOpen, setNavOpen] = useState(false); // mobile sidebar drawer

  const handleConfirmClose = async () => {
    setClosing(true);
    await dispatch(closeComplaint(confirmClose._id));
    setClosing(false);
    setConfirmClose(null);
  };

  // ── Auto-clear success message after 4 seconds ────────────────────────────
  // Same logic as before — just uses dispatch instead of setSuccessMsg("").
  useEffect(() => {
    if (!successMsg) return;
    const timer = setTimeout(() => dispatch(clearSuccessMsg()), 4000);
    return () => clearTimeout(timer);   // cleanup if component unmounts early
  }, [successMsg, dispatch]);

  // ── Derived counts (pure JS — no Redux needed here) ───────────────────────
  const openCount       = complaints.filter((c) => c.status === "Open").length;
  const inProgressCount = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedCount   = complaints.filter((c) => c.status === "Resolved").length;
  const resolutionRate  = complaints.length
    ? Math.round((resolvedCount / complaints.length) * 100)
    : 0;

  // ── Filtered list
  const filtered = complaints.filter((c) => {
  const matchStatus = statusFilter === "All" || c.status === statusFilter;
  const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
  return matchStatus && matchSearch;
});

  // ── Handler: submit new complaint ─────────────────────────────────────────
  const handleNewComplaint = (form) => {
    dispatch(createComplaint(form));
  };

  // ── Nav───────────────────────────────────────────────────────
  const mainNav = [{ icon: "⬛", label: "Dashboard" }];

  // Close button / closed label, shared by the desktop table and the mobile cards
  const renderAction = (c) =>
    c.status === "Closed" ? (
      <span className="text-xs font-semibold text-gray-400">🔒 Closed</span>
    ) : (
      <button
        onClick={(e) => { e.stopPropagation(); setConfirmClose(c); }}
        className="border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
      >
        Close
      </button>
    );

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">

      {/* ── Sidebar ─────────────────────────────────────────────────────────── */}
      <Sidebar subtitle="Complaint Management" open={navOpen} onClose={() => setNavOpen(false)}>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest px-3 mb-2">Main</p>
          {mainNav.map((item) => (
            <NavItem key={item.label} {...item} active />
          ))}
      </Sidebar>

      {/* ── Main area ──────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 flex flex-col">

        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-7 py-3 md:py-4 flex flex-wrap items-center gap-3 sticky top-0 z-30">
          <MenuButton onClick={() => setNavOpen(true)} />
          <div className="flex-1">
            <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
          </div>

          {/* Search — dispatch setSearch on every keystroke */}
          <input
            className="order-last sm:order-0 w-full sm:w-56 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-indigo-400"
            placeholder="🔍  Search complaints…"
            value={search}
            onChange={(e) => dispatch(setSearch(e.target.value))}
          />

          {/* <button className="border border-gray-200 rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Export
          </button> */}

          {/* Open modal — dispatch setShowModal(true) */}
          <button
            onClick={() => dispatch(setShowModal(true))}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg transition-colors whitespace-nowrap"
          >
            + New<span className="hidden sm:inline"> Complaint</span>
          </button>

          <button
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg transition-colors"
            onClick={() =>{
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              navigate("/")}}
          >
            Logout
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 md:p-7">

          {/* Success banner */}
          {successMsg && (
            <div className="bg-green-100 text-green-800 text-sm font-semibold px-4 py-3 rounded-xl mb-5 flex items-center gap-2">
              <span>✓</span> {successMsg}
            </div>
          )}

          {/* Metric cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
            <MetricCard label="Total Complaints" value={complaints.length} borderColor="border-indigo-500" sub="All time" />
            <MetricCard label="Open"             value={openCount}         borderColor="border-red-400"    sub="Needs attention" />
            <MetricCard label="In Progress"      value={inProgressCount}   borderColor="border-yellow-400" sub="Being handled" />
            <MetricCard label="Resolved"         value={resolvedCount}     borderColor="border-green-500"  sub={`${resolutionRate}% resolution rate`} />
          </div>

          {/* Complaint table card */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">

            {/* Card header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900">
                Complaints <span className="text-gray-400 font-normal">({filtered.length})</span>
              </h2>
            </div>

            {/* Filter tabs */}
            <div className="flex gap-1 px-4 md:px-5 py-3 border-b border-gray-100 overflow-x-auto">
              {["All", ...FILTER_STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => dispatch(setStatusFilter(s))}
                  className={`shrink-0 whitespace-nowrap px-4 py-1.5 rounded-full text-sm transition-all font-medium
                    ${statusFilter === s
                      ? "bg-indigo-100 text-indigo-700 font-bold"
                      : "text-gray-500 hover:bg-gray-100"
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Mobile: card list */}
            <div className="md:hidden">
              {filtered.length === 0 && (
                <p className="text-center text-gray-400 py-12 text-sm">No complaints found.</p>
              )}
              {filtered.map((c) => (
                <ComplaintCard
                  key={c._id}
                  complaint={c}
                  selected={selected?._id === c._id}
                  onClick={() => dispatch(setSelected(c))}
                  showAgent
                  actions={renderAction(c)}
                />
              ))}
            </div>

            {/* Desktop: table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["ID", "Complaint", "Category", "Priority", "Status", "Agent", "Filed", "Action", ""].map((h) => (
                      <th key={h} className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-5 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center text-gray-400 py-12 text-sm">
                        No complaints found.
                      </td>
                    </tr>
                  )}
                  {filtered.map((c, idx) => (
                    <tr
                      key={c._id}
                      onClick={() => dispatch(setSelected(c))}
                      className={`border-b border-gray-50 cursor-pointer transition-colors hover:bg-gray-50
                        ${selected?._id === c._id ? "bg-indigo-50" : ""}`}
                    >
                      <td className="px-5 py-4 text-xs font-bold text-gray-400">{idx + 1}</td>
                      <td className="px-5 py-4">
                        <div className="text-sm font-semibold text-gray-900">{c.title}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_STYLES[c.category] || CATEGORY_STYLES.Other}`}>
                          {c.category}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${PRIORITY_DOT[c.priority]}`}></span>
                          <span className="text-sm text-gray-600">{c.priority}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[c.status]}`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-gray-600">{c.assignedAgent?.name || "Unassigned"}</td>
                      <td className="px-5 py-4 text-xs text-gray-400">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-5 py-4">{renderAction(c)}</td>
                      <td className="px-5 py-4">
                        <button
                          onClick={(e) => { e.stopPropagation(); dispatch(setSelected(c)); }}
                          className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>

      {/* ── Modals ────────────────────────────────────────────────────────────── */}
      {showModal && (
        <NewComplaintModal
          onClose={() => dispatch(setShowModal(false))}
          onSubmit={handleNewComplaint}
        />
      )}
      {confirmClose && (
        <ConfirmDialog
          title="Close this complaint?"
          message={<>
            <span className="font-semibold">"{confirmClose.title}"</span> will be marked as
            Closed. Once closed, its status can no longer be changed.
          </>}
          busy={closing}
          busyLabel="Closing…"
          onConfirm={handleConfirmClose}
          onCancel={() => setConfirmClose(null)}
        />
      )}
      {selected && (
        <DetailPanel
          complaint={selected}
          onClose={() => dispatch(setSelected(null))}
        />
      )}
    </div>
  );
}