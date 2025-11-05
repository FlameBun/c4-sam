import { FaRegTrashAlt } from "react-icons/fa";

export default function ShoppingCart() {
  return (
    <div className="flex justify-between">
      <div className="w-[75%] text-[15px]">
        <div className="flex items-center border-b">
          <p>SHOPPING CART</p>
        </div>

        {/* sample data */}
        <div className="mt-2 rounded-full bg-[#6b000d] pl-2 text-[12px] text-white">Fall 2025</div>

        <div>
          <div className="mt-3 grid grid-cols-[1.25fr_3fr_2fr_2fr_2fr_1fr_1fr_0.5fr] gap-3 border-b px-2 text-[12px]">
            <div className="text-center">CLASS</div>
            <div className="text-center">TITLE</div>
            <div className="text-center">TIME</div>
            <div className="text-center">LOCATION</div>
            <div className="text-center">INSTRUCTOR</div>
            <div className="text-center">UNITS</div>
            <div className="text-center">STATUS</div>
            <div className="text-center"></div>
          </div>

          <div className="mt-3 grid grid-cols-[1.25fr_3fr_2fr_2fr_2fr_1fr_1fr_0.5fr] gap-3 rounded-[10px] border px-2 py-4 text-[12px]">
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>CSE 416-02</p>
                <p>(89908)</p>
              </div>
            </div>
            <div className="flex items-center justify-center text-center">
              Software Engineering (Lecture)
            </div>
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>MoWe</p>
                <p>3:30PM - 4:50PM</p>
              </div>
            </div>
            <div className="flex items-center justify-center">FREY HALL 317</div>
            <div className="flex items-center justify-center">Scott Stoller</div>
            <div className="flex items-center justify-center">3</div>
            <div className="flex items-center justify-center">Full</div>
            <div className="flex items-center justify-center">
              <FaRegTrashAlt className="h-[14px] w-[14px]" />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-[1.25fr_3fr_2fr_2fr_2fr_1fr_1fr_0.5fr] gap-3 rounded-[10px] border px-2 py-4 text-[12px]">
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>CSE 416-02</p>
                <p>(89908)</p>
              </div>
            </div>
            <div className="flex items-center justify-center text-center">
              Software Engineering (Lecture)
            </div>
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>MoWe</p>
                <p>3:30PM - 4:50PM</p>
              </div>
            </div>
            <div className="flex items-center justify-center">FREY HALL 317</div>
            <div className="flex items-center justify-center">Scott Stoller</div>
            <div className="flex items-center justify-center">3</div>
            <div className="flex items-center justify-center">Full</div>
            <div className="flex items-center justify-center">
              <FaRegTrashAlt className="h-[14px] w-[14px]" />
            </div>
          </div>

          <div className="mt-3 grid grid-cols-[1.25fr_3fr_2fr_2fr_2fr_1fr_1fr_0.5fr] gap-3 rounded-[10px] border px-2 py-4 text-[12px]">
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>CSE 416-02</p>
                <p>(89908)</p>
              </div>
            </div>
            <div className="flex items-center justify-center text-center">
              Software Engineering (Lecture)
            </div>
            <div className="flex items-center justify-center text-center leading-4">
              <div>
                <p>MoWe</p>
                <p>3:30PM - 4:50PM</p>
              </div>
            </div>
            <div className="flex items-center justify-center">FREY HALL 317</div>
            <div className="flex items-center justify-center">Scott Stoller</div>
            <div className="flex items-center justify-center">3</div>
            <div className="flex items-center justify-center">Full</div>
            <div className="flex items-center justify-center">
              <FaRegTrashAlt className="h-[14px] w-[14px]" />
            </div>
          </div>
        </div>
      </div>

      <div className="w-[20%] text-[15px]">
        <div className="flex items-center border-b">
          <p>SUMMARY</p>
        </div>

        <div className="mt-3 flex justify-between text-[13px]">
          <p>Classes</p>
          <p>4</p>
        </div>

        <div className="mt-3 flex justify-between text-[13px]">
          <p>Credits</p>
          <p>12</p>
        </div>

        <button className="mt-3 flex w-full cursor-pointer items-center justify-center rounded-[10px] bg-[#6b000d] py-1 text-[13px] text-white">
          REGISTER
        </button>
      </div>
    </div>
  );
}
