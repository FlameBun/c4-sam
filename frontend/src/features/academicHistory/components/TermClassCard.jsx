export default function TermClassCard({ cls }) {
  return (
    <>
      <div className="grid grid-cols-[1.5fr_4fr_1fr_1fr_1fr] border-b border-[#bebebe] py-3 text-[14px]">
        <div className="text-center">
          {cls.subject} {cls.courseNum}
        </div>
        <div className="text-center"></div>
        <div className="text-center">{cls.credits}.000</div>
        <div className="text-center">{cls.grade}</div>
        <div className="text-center"></div>
      </div>
    </>
  );
}
