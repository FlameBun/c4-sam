import { useContext } from "react";
import { AuthContext } from "../../../contexts/AuthContext";
import ClassRow from "./ClassRow";
import EditCapacityButton from "./EditCapacityButton";

export default function ClassCard({ sbuClass, onUpdateCapacity }) {
  const { authUser } = useContext(AuthContext);

  function handleAddToCart() {}

  return (
    <>
      {authUser.role !== "student" && (
        <>
          <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center gap-3 rounded-[10px] border px-2 py-3 text-xs">
            <ClassRow sbuClass={sbuClass} />
            {authUser.role === "registrar" && (
              <EditCapacityButton sbuClass={sbuClass} onUpdateCapacity={onUpdateCapacity} />
            )}
          </div>

          {sbuClass.associatedSections?.length > 0 &&
            sbuClass.associatedSections?.map((assocSection) => (
              <>
                <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center gap-3 rounded-[10px] border px-2 py-3 text-xs">
                  <ClassRow sbuClass={assocSection} />
                  {authUser.role === "registrar" && (
                    <EditCapacityButton sbuClass={sbuClass} onUpdateCapacity={onUpdateCapacity} />
                  )}
                </div>
              </>
            ))}
        </>
      )}

      {/* student view class search grouping section with associated section */}
      {authUser.role === "student" &&
        (sbuClass.associatedSections?.length > 0 ? (
          sbuClass.associatedSections.map((assocSection) => (
            <>
              <div className="relative rounded-[10px] border">
                <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center gap-x-3 gap-y-2 px-2 py-3 text-xs">
                  <ClassRow sbuClass={sbuClass} />

                  <div className="col-span-full my-1 w-[calc(100%-115px)] border-t"></div>

                  <ClassRow key={assocSection._id} sbuClass={assocSection} />
                  <div className="text-center"></div>

                  <div className="absolute top-1/2 right-4 -translate-y-1/2">
                    <button
                      className="cursor-pointer rounded-[10px] border px-2 py-1 text-xs"
                      onClick={handleAddToCart}
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </>
          ))
        ) : (
          <>
            <div className="relative rounded-[10px] border">
              <div className="grid grid-cols-[0.5fr_1fr_1fr_1fr_2fr_3fr_3fr_2fr_1.25fr_1.25fr_1.5fr] items-center gap-x-3 gap-y-2 px-2 py-3 text-xs">
                <ClassRow sbuClass={sbuClass} />
                <div className="absolute top-1/2 right-4 -translate-y-1/2">
                  <button
                    className="cursor-pointer rounded-[10px] border px-2 py-1 text-xs"
                    onClick={handleAddToCart}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </>
        ))}
    </>
  );
}
