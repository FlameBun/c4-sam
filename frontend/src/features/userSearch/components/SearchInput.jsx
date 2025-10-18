export default function SearchInput({ label, value, onChange }) {
  return (
    <div>
      <p className="text-[12px]">{label}:</p>
      <input
        type="text"
        className="h-[28px] w-[120px] rounded-md border p-1 text-[12px]"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
