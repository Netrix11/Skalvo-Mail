"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import type { Workspace } from "./sidebar";

export function WorkspaceSwitcher({
  workspaces,
  selectedId,
}: {
  workspaces: Workspace[];
  selectedId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selected = workspaces.find((w) => w.id === selectedId) || workspaces[0];

  const selectWorkspace = async (id: string) => {
    await window.cookieStore.set({
      name: "workspaceId",
      value: id,
      path: "/",
    });
    window.location.reload();
  };

  if (!selected) return null;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between border border-white/10 bg-transparent px-3 py-3 text-sm font-medium text-white transition hover:border-white/18 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
      >
        <span className="truncate">{selected.name}</span>
        <ChevronsUpDown className="h-4 w-4 text-white/40" />
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-2 w-full overflow-hidden border border-white/10 bg-[var(--panel)] shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
          <ul className="py-1">
            {workspaces.map((workspace) => (
              <li key={workspace.id}>
                <button
                  type="button"
                  onClick={() => {
                    void selectWorkspace(workspace.id);
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left text-sm text-[var(--muted-strong)] transition hover:bg-white/[0.03] hover:text-white"
                >
                  <span className="truncate">{workspace.name}</span>
                  {workspace.id === selectedId && (
                    <Check className="h-4 w-4 text-[var(--accent)]" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
