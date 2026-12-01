import { STATUS_STYLES, PRIORITY_DOT, CATEGORY_STYLES } from "../data/constants";

// Mobile replacement for a complaint table row.
export default function ComplaintCard({ complaint: c, selected, onClick, showSubmitter, showAgent, actions }) {
  return (
    <div
      onClick={onClick}
      className={`px-4 py-4 border-b border-gray-100 cursor-pointer active:bg-gray-50 ${selected ? "bg-indigo-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-sm font-semibold text-gray-900 wrap-break-word">{c.title}</div>
          {showSubmitter && (
            <div className="text-xs text-gray-400 mt-0.5">{c.submitter?.name || "Unknown"}</div>
          )}
        </div>
        <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[c.status]}`}>
          {c.status}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-2.5 text-xs text-gray-500">
        <span className={`font-semibold px-2.5 py-1 rounded-full ${CATEGORY_STYLES[c.category] || CATEGORY_STYLES.Other}`}>
          {c.category}
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${PRIORITY_DOT[c.priority]}`}></span>
          {c.priority}
        </span>
        {showAgent && <span>👤 {c.assignedAgent?.name || "Unassigned"}</span>}
        <span className="text-gray-400">
          {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—"}
        </span>
      </div>

      {actions && (
        <div className="flex items-center gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </div>
  );
}
