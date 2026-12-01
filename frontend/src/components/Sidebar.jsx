// Responsive sidebar: always visible on md+ screens, a slide-in drawer on phones.
export default function Sidebar({ subtitle, open, onClose, children }) {
  return (
    <>
      {/* Dark backdrop behind the drawer on phones */}
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 bg-slate-900 flex flex-col py-6 h-dvh shrink-0
          transition-transform duration-200 ${open ? "translate-x-0" : "-translate-x-full"}
          md:sticky md:top-0 md:z-auto md:translate-x-0`}
      >
        <div className="px-6 pb-5 border-b border-slate-700 flex items-start justify-between">
          <div>
            <div className="text-lg font-bold text-slate-100 tracking-tight">ResolveIQ</div>
            <div className="text-xs text-slate-500 mt-0.5">{subtitle}</div>
          </div>
          <button
            onClick={onClose}
            className="md:hidden text-slate-400 hover:text-slate-200 text-2xl leading-none -mt-1"
            aria-label="Close menu"
          >
            &times;
          </button>
        </div>

        {/* Picking a nav item closes the drawer on phones */}
        <nav className="px-3 mt-5 flex-1" onClick={onClose}>
          {children}
        </nav>
      </aside>
    </>
  );
}

// Hamburger button shown in the top bar on phones only.
export function MenuButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="md:hidden -ml-1 p-2 text-gray-600 hover:text-gray-900 text-xl leading-none"
      aria-label="Open menu"
    >
      ☰
    </button>
  );
}
