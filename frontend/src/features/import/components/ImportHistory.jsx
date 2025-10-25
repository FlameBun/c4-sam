import * as Dialog from "@radix-ui/react-dialog";
import * as Tabs from "@radix-ui/react-tabs";
import { IoMdClose } from "react-icons/io";
import { PiWarningFill } from "react-icons/pi";

export default function ImportHistory() {
  return (
    <Dialog.Root>
      <div className="flex w-[35%] flex-col gap-1.5">
        <h3 className="border-b text-[15px]">IMPORT HISTORY</h3>
        <div className="flex h-[300px] shrink-0 flex-col gap-2 overflow-y-auto pr-3">
          <Dialog.Trigger asChild>
            <div className="flex items-center justify-between rounded-lg border p-2 transition-colors hover:bg-gray-100">
              <div className="flex flex-col gap-0.5">
                <div className="text-[9px] text-[#6B000D]">SEPTEMBER 02, 2025 9:18 AM</div>
                <div className="text-sm">users1.yaml</div>
              </div>
              <PiWarningFill className="text-3xl text-yellow-500" />
            </div>
          </Dialog.Trigger>
          <Dialog.Trigger asChild>
            <div className="flex items-center justify-between rounded-lg border p-2 transition-colors hover:bg-gray-100">
              <div className="flex flex-col gap-0.5">
                <div className="text-[9px] text-[#6B000D]">SEPTEMBER 02, 2025 9:18 AM</div>
                <div className="text-sm">users1.yaml</div>
              </div>
              <PiWarningFill className="text-3xl text-red-700" />
            </div>
          </Dialog.Trigger>
        </div>
      </div>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 w-[90%] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 shadow-lg">
          <Dialog.Close asChild>
            <IoMdClose className="absolute top-3 right-3 cursor-pointer rounded-full p-1 text-3xl hover:bg-gray-200" />
          </Dialog.Close>
          <Dialog.Title className="mb-3 text-lg font-semibold">IMPORT WARNINGS</Dialog.Title>
          <Tabs.Root defaultValue="users">
            <Tabs.List className="mb-3 flex border-b">
              <Tabs.Trigger
                value="users"
                className="cursor-pointer rounded-t-lg px-4 py-1 text-xs data-[state=active]:bg-gray-200"
              >
                USERS
              </Tabs.Trigger>
              <Tabs.Trigger
                value="class-schedule"
                className="cursor-pointer rounded-t-lg px-4 py-1 text-xs data-[state=active]:bg-gray-200"
              >
                CLASS SCHEDULE
              </Tabs.Trigger>
            </Tabs.List>
            <Tabs.Content value="users">
              <div className="py-10 text-center text-sm text-gray-700">No logs to display.</div>
            </Tabs.Content>
            <Tabs.Content value="class-schedule">
              <div className="py-10 text-center text-sm text-gray-700">No logs to display.</div>
            </Tabs.Content>
          </Tabs.Root>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
