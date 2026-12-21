const CountBadge = ({ count, className = "" }) =>
  count > 0 ? (
    <span
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-xs font-bold text-error-content ${className}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  ) : null;

export default CountBadge;
