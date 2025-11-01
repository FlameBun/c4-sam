import { useQuery } from "@tanstack/react-query";
import { getInstructorClasses } from "../api/getInstructorClasses";
import ClassCards from "../components/ClassCard";

export default function MyClassesPage() {
  const { data } = useQuery({
    queryKey: ["instructor-classes"],
    queryFn: () => getInstructorClasses(),
  });

  console.log(data);

  const classes = data?.classesQuery || [];

  return (
    <div className="mr-8 ml-15 w-full">
      <div className="mt-10 flex border-b text-xs">
        <div className="text-[15px]">MY CLASSES</div>
      </div>

      <div className="mt-6 grid grid-cols-[1fr_1.25fr_3.25fr_1fr_2fr_2fr_1.25fr_1.5fr] gap-3 border-b text-[13px]">
        <div className="text-center">NUM.</div>
        <div className="text-center">CLASS</div>
        <div className="text-center">TITLE</div>
        <div className="text-center">ENROLLED</div>
        <div className="text-center">TIME</div>
        <div className="text-center">LOCATION</div>
        <div className="text-center">MEETING DATES</div>
      </div>

      {classes.map((cls) => (
        <ClassCards key={cls._id} cls={cls} />
      ))}
    </div>
  );
}
