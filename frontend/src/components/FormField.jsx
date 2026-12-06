function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  ...props
}) {
  return (
    <div>
      <label htmlFor={name} className="aas-label mb-2 block text-[0.68rem] font-semibold">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="aas-input"
        {...props}
      />
    </div>
  )
}

export default FormField
