function Navbar({ children }) {
  return (
    <>
      <div className="flex w-[205]">
        <div className="w-[200px] grow rounded-tr-[22.5px] bg-[#6B000d]">
          <div className="py-10 text-[13.5px] text-white">{children}</div>
        </div>
      </div>
    </>
  );
}

export default Navbar;
