import "./Button.css";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  icon,
  type = "button",
  onClick,
  disabled = false,
  className = "",
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`ui-btn ${variant} ${size} ${className}`}
    >
      {icon && <span className="ui-btn-icon">{icon}</span>}
      {children}
    </button>
  );
}