import { STATUSES, STATUS_STYLES, PRIORITY_DOT, CATEGORY_STYLES } from "../data/constants";

export default function DetailPanel({ complaint, onClose, onStatusChange, onAssign, agentlist = [] }) {
  if (!complaint) return null;
  const filteredlist = agentlist.filter((agent) => agent.status === "Active");
  const isClosed = complaint.status === "Closed";

  return (
    <div className="fixed top-0 right-0 w-full sm:w-96 h-dvh bg-white border-l border-gray-200 z-40 overflow-y-auto shadow-2xl">

      {/* Header */}
      <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between gap-3 mb-2">
          <span className="text-xs font-bold text-indigo-600 tracking-wider truncate">{complaint._id}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none p-1 -m-1" aria-label="Close">&times;</button>
        </div>
        <h3 className="text-base font-bold text-gray-900 leading-snug">{complaint.title}</h3>
        <div className="flex gap-2 mt-3 flex-wrap">
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_STYLES[complaint.status]}`}>
            {complaint.status}
          </span>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${CATEGORY_STYLES[complaint.category] || CATEGORY_STYLES.Other}`}>
            {complaint.category}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="px-5 sm:px-6 py-5 flex flex-col gap-5">

        {/* Description */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</p>
          <p className="text-sm text-gray-600 leading-relaxed">{complaint.description || "No description provided."}</p>
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Submitter</p>
            <p className="text-sm font-semibold text-gray-800">{complaint.submitter?.name || "Unknown"}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Email</p>
            <p className="text-sm text-indigo-600 font-medium break-all">{complaint.submitter?.email || "—"}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Priority</p>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${PRIORITY_DOT[complaint.priority]}`}></span>
              <span className="text-sm font-semibold text-gray-800">{complaint.priority}</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Filed on</p>
            <p className="text-sm font-semibold text-gray-800">
              {complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : "—"}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Assigned to</p>
            {onAssign && !isClosed ? (
              <select
                value={complaint.assignedAgent?._id || "Unassigned"}
                onChange={(e) => onAssign(complaint._id, e.target.value === "Unassigned" ? null : e.target.value)}
                className="text-sm border border-gray-200 rounded-lg px-2 py-1 bg-gray-50 outline-none focus:border-indigo-400"
              >
                <option value="Unassigned">Unassigned</option>
                {filteredlist.map((agent) => (
                  <option key={agent._id} value={agent._id}>{agent.name}</option>
                ))}
              </select>
            ) : (
              <p className="text-sm font-semibold text-gray-800">
                {complaint.assignedAgent?.name || "Unassigned"}
              </p>
            )}
          </div>
        </div>

        {/* Status update */}
        {isClosed && (onStatusChange || onAssign) && (
          <div className="bg-gray-100 text-gray-600 text-sm font-medium px-4 py-3 rounded-lg">
            🔒 This complaint was closed
            {complaint.closedAt ? ` on ${new Date(complaint.closedAt).toLocaleDateString()}` : ""} and can no longer be updated.
          </div>
        )}
        {onStatusChange && !isClosed && (
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Update Status</p>
            <div className="flex gap-2 flex-wrap">
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange(complaint._id, s)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border-2 transition-all
                    ${complaint.status === s
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-indigo-300"
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}