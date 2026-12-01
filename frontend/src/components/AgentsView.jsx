import { useForm } from "react-hook-form";
import { useSelector, useDispatch } from "react-redux";
import { useState } from "react";
import {
  fetchAgents,
  toggleAgentStatus,
  removeAgent,
  setAgentSearch,
  setAgentModal,
} from "../features/complaint/agentSlice";
import AgentDetailModal from "./AgentDetailModel";
import { API } from "../config";

// ── Add Agent modal ──────────────────────────────────────────────────────
function AddAgentModal({ onClose, onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "", email: "", password: "" } });

  const [apiError, setApiError] = useState("");

  const handleFormSubmit = async (data) => {
    setApiError("");
    try {
      await onSubmit(data);
    } catch (err) {
      setApiError(err.message);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90dvh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-5 sm:px-7 pt-6 pb-4 border-b border-gray-100">
          <h2 className="text-xl font-extrabold text-gray-900">Add New Agent</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="px-5 sm:px-7 py-5 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
                errors.name ? "border-red-400" : "border-gray-200"
              }`}
              placeholder="e.g. Priya Sharma"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
                errors.email ? "border-red-400" : "border-gray-200"
              }`}
              placeholder="agent@resolveiq.com"
              {...register("email", {
                required: "Email is required",
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
              })}
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              className={`w-full border rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 ${
                errors.password ? "border-red-400" : "border-gray-200"
              }`}
              placeholder="At least 6 characters"
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "At least 6 characters" },
              })}
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          {apiError && (
            <p className="text-red-500 text-sm text-center -mt-1">{apiError}</p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-lg text-sm transition-colors mt-1 disabled:opacity-60"
          >
            {isSubmitting ? "Adding..." : "Add Agent"}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Agents management view ──────────────────────────────────────────────────
export default function AgentsView() {
  const dispatch = useDispatch();
  const complaints = useSelector((state) => state.complaints.list);
  const agents = useSelector((state) => state.agents.list);
  const search = useSelector((state) => state.agents.search);
  const showModal = useSelector((state) => state.agents.showModal);
  const loading = useSelector((state) => state.agents.loading);

  const [selectedAgent, setSelectedAgent] = useState(null);

  // Agents are fetched once by AdminPage, so switching tabs doesn't refetch.
  // Only show the loading row on the very first load, not on background refreshes.
  const showLoading = loading && agents.length === 0;

  const filtered = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = agents.filter((a) => a.status === "Active").length;

  // total complaint count for a given agent (used in the table column)
  const countFor = (agentId) => complaints.filter((c) => c.assignedAgent?._id === agentId).length;

  const handleAddAgent = async (data) => {
    const token = localStorage.getItem('token');

    const res = await fetch(`${API}/api/admin/create-agent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || 'Failed to add agent');
    }

    dispatch(setAgentModal(false));
    dispatch(fetchAgents()); // refetch the real list instead of faking a local entry
  };

  return (
    <>
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Agents</h2>
          <p className="text-sm text-gray-400">
            {agents.length} total · {activeCount} active
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            className="flex-1 sm:flex-none min-w-0 sm:w-56 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 outline-none focus:border-indigo-400"
            placeholder="🔍  Search agents…"
            value={search}
            onChange={(e) => dispatch(setAgentSearch(e.target.value))}
          />
          <button
            onClick={() => dispatch(setAgentModal(true))}
            className="shrink-0 whitespace-nowrap bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            + Add Agent
          </button>
        </div>
      </div>

      {/* Agents table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Mobile: card list */}
        <div className="md:hidden">
          {showLoading && <p className="text-center text-gray-400 py-12 text-sm">Loading agents...</p>}
          {!showLoading && filtered.length === 0 && (
            <p className="text-center text-gray-400 py-12 text-sm">No agents found.</p>
          )}
          {!loading && filtered.map((a) => (
            <div key={a._id} className="px-4 py-4 border-b border-gray-100">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-gray-900">{a.name}</div>
                  <div className="text-xs text-indigo-600 break-all mt-0.5">{a.email}</div>
                </div>
                <span
                  className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${
                    a.status === "Active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {a.status}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 mt-3">
                <span className="text-xs text-gray-500">
                  <span className="font-bold text-indigo-700">{countFor(a._id)}</span> complaints
                </span>
                <div className="flex gap-4">
                  <button
                    onClick={() => dispatch(toggleAgentStatus(a._id))}
                    className="text-indigo-600 text-sm font-semibold"
                  >
                    {a.status === "Active" ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    onClick={() => dispatch(removeAgent(a._id))}
                    className="text-red-500 text-sm font-semibold"
                  >
                    Remove
                  </button>
                  <button onClick={() => setSelectedAgent(a)} className="text-indigo-600 text-sm font-semibold">
                    Info
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                {["Name", "Email", "Complaints", "Status", ""].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-bold text-gray-400 uppercase tracking-wider px-5 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {showLoading && (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-12 text-sm">
                    Loading agents...
                  </td>
                </tr>
              )}
              {!showLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center text-gray-400 py-12 text-sm">
                    No agents found.
                  </td>
                </tr>
              )}
              {!loading && filtered.map((a) => (
                <tr key={a._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-4 text-sm font-semibold text-gray-900">{a.name}</td>
                  <td className="px-5 py-4 text-sm text-indigo-600 break-all">{a.email}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center justify-center min-w-8 text-sm font-bold text-indigo-700 bg-indigo-50 rounded-full px-2.5 py-1">
                      {countFor(a._id)}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        a.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-3 justify-end">
                      <button
                        onClick={() => dispatch(toggleAgentStatus(a._id))}
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold cursor-pointer"
                      >
                        {a.status === "Active" ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => dispatch(removeAgent(a._id))}
                        className="text-red-500 hover:text-red-700 text-sm font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                      <button
                        className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold cursor-pointer"
                        onClick={() => setSelectedAgent(a)}
                      >
                        Info
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <AddAgentModal
          onClose={() => dispatch(setAgentModal(false))}
          onSubmit={handleAddAgent}
        />
      )}

      {selectedAgent && (
        <AgentDetailModal
          agent={selectedAgent}
          complaints={complaints}
          onClose={() => setSelectedAgent(null)}
        />
      )}
    </>
  );
}