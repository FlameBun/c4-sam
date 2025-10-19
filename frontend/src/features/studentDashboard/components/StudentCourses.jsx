export default function StudentCourses() {
  return (
    <>
      <div className="flex w-[65%] flex-col">
        <div className="mt-10 border-b">
          <h2 className="text-[15px]">MY COURSES</h2>
        </div>

        <div className="mt-2 rounded-full bg-[#6B000D]">
          <p className="pl-2 text-[12px] text-white">SEMESTER: Fall 2025</p>
        </div>

        <div className="mt-4 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] gap-3 border-b pr-6 pl-3 text-xs">
          <div className="text-center">CLASS</div>
          <div className="text-center">TITLE</div>
          <div className="text-center">INSTRUCTOR</div>
          <div className="text-center">TIME</div>
          <div className="text-center">LOCATION</div>
        </div>

        {/* sample */}
        <div className="">
          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>

          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>

          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>

          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>

          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>

          <div className="mt-3 grid grid-cols-[0.8fr_2.5fr_2fr_2fr_1fr] items-center gap-3 rounded-[10px] border py-3 pr-5 pl-3 text-[13.5px]">
            <div className="text-center">CSE 220</div>
            <div className="text-center">Programming Abstractions</div>
            <div className="text-center">Ritwik Banerjee</div>
            <div className="text-center leading-4">
              <p>MoWe</p>
              <p>11:00AM - 12:20PM</p>
            </div>
            <div className="text-center leading-4">ENGINEERING 145</div>
          </div>
        </div>
      </div>
    </>
  );
}
