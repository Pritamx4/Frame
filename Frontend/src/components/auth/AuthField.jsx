const AuthField = ({
  label,
  type = "text",
  name,
  placeholder,
  value,
  onChange,
  icon,
  trailing,
  hasError = false,
  required = true,
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-1.5 block text-[11px] font-medium text-[#777777]"
    >
      {label}
    </label>
    <div className="relative flex items-center">
      <span
        className={`pointer-events-none absolute left-3.5 transition-colors duration-150 ${
          hasError ? "text-red-400/80" : "text-[#555555]"
        }`}
      >
        {icon}
      </span>
      <input
        id={name}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full border bg-[#0A0A0A] py-3 pl-[42px] text-[13px] text-[#EDEDED] outline-none transition-colors duration-150 ${
          hasError
            ? "border-red-500/50 focus:border-red-500/80"
            : "border-[#222222] focus:border-[#444444]"
        } ${trailing ? "pr-[42px]" : "pr-3.5"}`}
      />
      {trailing}
    </div>
  </div>
);

export default AuthField;
