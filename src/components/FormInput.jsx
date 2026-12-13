// src/components/FormInput.jsx
export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  placeholder,
  error,
  rows,
  options,
  maxLength,
  accept,
  multiple,
}) {
  const baseClass = `w-full bg-gray-100 dark:bg-neutral-800 focus:bg-white dark:focus:bg-neutral-900 border ${
    error
      ? 'border-red-500'
      : 'border-transparent focus:border-gray-300 dark:focus:border-neutral-600'
  } rounded-2xl px-4 py-3 text-sm focus:outline-none transition text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-neutral-500`

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1">
          {label}
        </label>
      )}

      {options ? (
        <select
          name={name}
          value={value}
          onChange={onChange}
          className={baseClass}
        >
          {options.map((opt) => (
            <option key={opt.value || opt} value={opt.value || opt}>
              {opt.label || opt}
            </option>
          ))}
        </select>
      ) : rows ? (
        <textarea
          name={name}
          rows={rows}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={baseClass}
        />
      ) : type === 'file' ? (
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={onChange}
          className={`w-full bg-gray-100 dark:bg-neutral-800 rounded-2xl px-4 py-3 text-sm text-gray-600 dark:text-gray-300 file:mr-4 file:py-1.5 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-900 dark:file:bg-red-600 file:text-white ${
            error ? 'border border-red-500' : ''
          }`}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          maxLength={maxLength}
          className={baseClass}
        />
      )}

      {error && <p className="text-xs text-red-500 mt-1 ml-1">{error}</p>}
    </div>
  )
}