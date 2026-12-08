export function Navbar() {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-ink text-white flex items-center justify-center shadow-xs group-hover:bg-royalIndigo transition-colors">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L4 5.5v6.2c0 5.3 3.4 10.1 8 11.3 4.6-1.2 8-6 8-11.3V5.5L12 2z" />
              <path d="M12.5 7.5L9 13h3.5l-1 4.5L15 12h-3.5l1-4.5z" fill="#10B981" stroke="none" />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-ink">VoltProof</span>
            <span className="hidden sm:inline-block text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-canvas text-slateText border border-hairline">
              Proof-of-Flex
            </span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slateText">
          <a href="#how-it-works" className="hover:text-ink transition-colors">
            How It Works
          </a>
          <a href="#sandbox" className="hover:text-ink transition-colors">
            Live Sandbox
          </a>
          <a href="#architecture" className="hover:text-ink transition-colors">
            Architecture
          </a>
          <a href="#security" className="hover:text-ink transition-colors">
            Security
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#sandbox"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-royalIndigo hover:bg-blue-700 text-white text-sm font-semibold shadow-xs transition"
          >
            <span>Launch Interactive Sandbox</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
}
