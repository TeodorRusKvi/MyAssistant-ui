import { Thread } from "@assistant-ui/react-ui";
// import your sidebar/header if you want

export default function Page() {
  return (
    <div className="flex h-screen">
      {/* Sidebar, header, etc. */}
      <aside className="w-64 border-r bg-sidebar">
        {/* ...sidebar content... */}
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="h-16 border-b flex items-center px-4">
          {/* ...header content... */}
          <span className="font-bold">My Assistant</span>
        </header>
        <section className="flex-1 overflow-auto">
          <Thread />
        </section>
      </main>
    </div>
  );
}