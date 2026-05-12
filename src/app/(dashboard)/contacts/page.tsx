import { listWorkspaceContacts } from "@/lib/contacts";
import { requireWorkspaceContext } from "@/lib/workspace-context";
import { addContact } from "./actions";

export default async function ContactsPage() {
  const context = await requireWorkspaceContext();
  const contacts = await listWorkspaceContacts(context.activeWorkspace.id);

  return (
    <div className="space-y-8">
      <section className="border border-white/10 bg-[var(--panel)] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[var(--muted)]">
          Contacts
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.05em] text-white">
          Audience records for {context.activeWorkspace.name}.
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--muted-strong)]">
          Add contacts manually, capture them from website forms, or prepare for
          Whop member sync in Phase 2. Website and API leads are functional now.
        </p>
      </section>

      <form
        action={addContact}
        className="grid gap-3 border border-white/10 p-5 md:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <input
          name="email"
          type="email"
          required
          placeholder="email@example.com"
          className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
        />
        <input
          name="name"
          placeholder="Name"
          className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
        />
        <input
          name="tags"
          placeholder="tags, separated, by comma"
          className="border border-white/10 bg-transparent px-4 py-3 text-sm text-white outline-none"
        />
        <button
          type="submit"
          className="border border-[var(--accent)] bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#04121d]"
        >
          Add contact
        </button>
      </form>

      <section className="border border-white/10">
        <div className="grid grid-cols-[1.2fr_1fr_1fr] border-b border-white/10 px-4 py-3 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
          <span>Email</span>
          <span>Source</span>
          <span>Status</span>
        </div>
        {contacts.length === 0 ? (
          <div className="p-6 text-sm text-[var(--muted)]">
            No contacts yet.
          </div>
        ) : (
          contacts.map((contact) => (
            <div
              key={contact.id}
              className="grid grid-cols-[1.2fr_1fr_1fr] border-b border-white/5 px-4 py-3 text-sm"
            >
              <span className="text-white">{contact.email}</span>
              <span>{contact.source}</span>
              <span>{contact.status}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
