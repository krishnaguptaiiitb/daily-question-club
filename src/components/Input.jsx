export default function Input({
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
  required = false
}) {
  return (
    <div
      style={{
        marginBottom: "14px"
      }}
    >
      {label && (
        <label
          style={{
            display: "block",
            marginBottom: "8px",
            fontWeight: 700,
            color: "#2B2F32"
          }}
        >
          {label}
          {required ? " *" : ""}
        </label>
      )}

      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        style={{
          width: "100%",
          padding: "12px 14px",
          borderRadius: "10px",
          border: "1px solid rgba(43,47,50,0.06)",
          background: "#fff",
          color: "#2B2F32",
          fontSize: "15px",
          outline: "none",
          boxShadow: "none"
        }}
      />
    </div>
  );
}
