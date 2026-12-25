const AuthField = ({
  label,
  type = "text",
  name,
  placeholder,
  value,
  onChange,
  icon,
  trailing,
  inputStyle,
  inputWrap,
  iconStyle,
  required = true,
}) => {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: 11,
          fontWeight: 500,
          color: "#777777",
          marginBottom: 6,
        }}
      >
        {label}
      </label>
      <div style={inputWrap}>
        <span style={iconStyle}>{icon}</span>
        <input
          type={type}
          name={name}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          style={inputStyle}
          onFocus={(e) => (e.target.style.borderColor = "#444444")}
          onBlur={(e) => (e.target.style.borderColor = "#222222")}
        />
        {trailing}
      </div>
    </div>
  );
};

export default AuthField;
