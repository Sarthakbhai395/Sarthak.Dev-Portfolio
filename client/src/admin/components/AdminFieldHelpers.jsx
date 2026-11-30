export function AdminInput({ label, id, required = false, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bone-400">
          {label} {required && <span className="text-lime-accent">*</span>}
        </label>
      )}
      <input
        id={id}
        required={required}
        className="h-10 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
        {...props}
      />
    </div>
  );
}

export function AdminTextarea({ label, id, rows = 3, required = false, className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bone-400">
          {label} {required && <span className="text-lime-accent">*</span>}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        required={required}
        className="w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 p-3 text-sm text-bone-100 placeholder:text-bone-500 focus:border-lime-accent focus:outline-none"
        {...props}
      />
    </div>
  );
}

export function AdminSelect({ label, id, options = [], className = '', ...props }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-bone-400">
          {label}
        </label>
      )}
      <select
        id={id}
        className="h-10 w-full rounded-[2px] border border-charcoal-700 bg-charcoal-950 px-3 text-sm text-bone-100 focus:border-lime-accent focus:outline-none"
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}


