function Header() {
  return (
    <div className="flex justify-between border-b border-black/20 py-3 pr-5 pl-6 text-[#6B000d] shadow-[0_2px_3px_rgba(0,0,0,0.3)]">
      <h1 className="text-[30px] font-bold">SAM</h1>
      <div className="text-right leading-4">
        <p className="text-[13.5px] font-semibold">Charles Brown</p>
        <p className="text-[12px]">charles.brown@stonybrook.edu</p>
        <p className="text-[12px]">100123456</p>
      </div>
    </div>
  );
}

export default Header;
