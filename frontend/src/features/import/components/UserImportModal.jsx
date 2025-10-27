import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { useState } from "react";
import { IoMdClose } from "react-icons/io";
import { PiWarningFill } from "react-icons/pi";

export default function UserImportModal({ importLog }) {
  const { userImportErrors, classScheduleErrors } = importLog;
  const [activeTab, setActiveTab] = useState("users");

  return (
    <Dialog.Content className="fixed top-1/2 left-1/2 w-[35%] min-w-2xl -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-5 shadow-lg">
      <Dialog.Close asChild>
        <IoMdClose className="absolute top-3 right-3 cursor-pointer rounded-full p-1 text-3xl hover:bg-gray-200" />
      </Dialog.Close>
      <Dialog.Title className="mb-3 flex items-center gap-1.5">
        <div className="text-lg font-semibold">IMPORT ERRORS</div>
        {importLog.status === "warning" && <PiWarningFill className="text-2xl text-yellow-500" />}
        {importLog.status === "failure" && <PiWarningFill className="text-2xl text-red-700" />}
      </Dialog.Title>
      {importLog.status === "failure" && (
        <div className="my-3">
          <span className="text-red-700">WARNING</span>: Our servers encountered an unexpected error
          occurred while importing user data. Not all users in the file may have been processed.
        </div>
      )}
      <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List className="mb-3 flex border-b">
          <Tabs.Trigger
            value="users"
            className="cursor-pointer rounded-t-lg px-4 py-1 text-sm data-[state=active]:bg-gray-200"
          >
            USERS
          </Tabs.Trigger>
          <Tabs.Trigger
            value="class-schedule"
            className="cursor-pointer rounded-t-lg px-4 py-1 text-sm data-[state=active]:bg-gray-200"
          >
            CLASS SCHEDULE
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="users">
          <div className="flex flex-col gap-1.5">
            <div className="my-3 flex flex-col gap-1 text-sm">
              <div>
                <span className="text-[#C0610D]">DUPLICATE</span>: The user has a duplicate SBU_ID
                or email (or name if the user is also an instructor).
              </div>
              <div>
                <span className="text-[#6B000D]">UNKNOWN</span>: There was an unexpected error in
                importing the user.
              </div>
            </div>
            <div className="grid grid-cols-[0.5fr_1fr] border-b px-4 pb-1 text-xs">
              <div>ERROR</div>
              <div>USER</div>
            </div>
            <div
              className={`h-[50vh] overflow-y-auto pr-3 ${userImportErrors.length === 0 && "flex items-center"}`}
            >
              {userImportErrors.length === 0 ? (
                <div className="grow text-center text-sm text-gray-700">No logs to display.</div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {userImportErrors.map((error) => (
                    <div
                      key={error._id}
                      className="grid grid-cols-[0.5fr_1fr] items-center rounded-lg border px-4 py-2 text-xs"
                    >
                      <div
                        className={`${error.errorType === "duplicate" ? "text-[#C0610D]" : "text-[#6B000D]"}`}
                      >
                        {error.errorType.toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <div className="text-[10px] text-[#6B000D]">
                          {error.user.role === "student" && "STUDENT"}
                          {error.user.role === "instructor" && "INSTRUCTOR"}
                          {error.user.role === "academic_advisor" && "ACADEMIC ADVISOR"}
                          {error.user.role === "registrar" && "REGISTRAR"}
                        </div>
                        <div>
                          {error.user.name.first} {error.user.name.last}
                        </div>
                        <div>{error.user.email}</div>
                        <div>{error.user.sbuId}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>
        <Tabs.Content value="class-schedule">
          <div className="flex flex-col gap-1.5">
            <div className="grid grid-cols-[1fr_1.7fr] border-b px-4 pb-1 text-xs">
              <div>STUDENT</div>
              <div>UNKNOWN CLASSES</div>
            </div>
            <div
              className={`h-[50vh] overflow-y-auto pr-3 ${classScheduleErrors.length === 0 && "flex items-center"}`}
            >
              {classScheduleErrors.length === 0 ? (
                <div className="grow text-center text-sm text-gray-700">No logs to display.</div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {classScheduleErrors.map((error) => (
                    <div
                      key={error._id}
                      className="grid grid-cols-[1fr_1.7fr] rounded-lg border px-4 py-2 text-xs"
                    >
                      <div className="flex flex-col">
                        <div>
                          {error.user.name.first} {error.user.name.last}
                        </div>
                        <div>{error.user.email}</div>
                        <div>{error.user.sbuId}</div>
                      </div>
                      <div className="flex flex-col gap-1">
                        {error.unknownClasses.map((unknownClass) => (
                          <div>{unknownClass.classStr}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Tabs.Content>
      </Tabs.Root>
    </Dialog.Content>
  );
}
