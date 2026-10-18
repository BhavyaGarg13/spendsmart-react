import { createContext, useContext } from "react";
import { useAuth } from "./AuthContext";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { demoGroup } from "../data/demoGroup";

const GroupContext = createContext(null);

export function GroupProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.id ?? "guest";
  const [groups, setGroups] = useLocalStorage(`${uid}:groups`, []);
  const [sharedExpenses, setSharedExpenses] = useLocalStorage(`${uid}:sharedExpenses`, []);

  function createGroup(name, otherNames) {
    const group = {
      id: crypto.randomUUID(),
      name,
      members: [
        { id: user.id, name: user.name },
        ...otherNames.map((n) => ({ id: crypto.randomUUID(), name: n })),
      ],
    };
    setGroups((cur) => [...cur, group]);
    return group.id;
  }

  function deleteGroup(groupId) {
    setGroups((cur) => cur.filter((g) => g.id !== groupId));
    setSharedExpenses((cur) => cur.filter((e) => e.groupId !== groupId));
  }

  function addMember(groupId, name) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return { ok: false, error: "Group not found" };
    const clean = name.trim();
    if (!clean) return { ok: false, error: "Enter a name" };
    if (group.members.some((m) => m.name.toLowerCase() === clean.toLowerCase()))
      return { ok: false, error: "That name is already in the group" };
    setGroups((cur) =>
      cur.map((g) =>
        g.id === groupId
          ? { ...g, members: [...g.members, { id: crypto.randomUUID(), name: clean }] }
          : g
      )
    );
    return { ok: true };
  }

  function removeMember(groupId, memberId) {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return { ok: false, error: "Group not found" };
    if (memberId === user.id) return { ok: false, error: "You can't remove yourself" };
    if (group.members.length <= 2)
      return { ok: false, error: "A group needs at least 2 members" };
    const used = sharedExpenses.some(
      (e) =>
        e.groupId === groupId &&
        (e.paidBy === memberId || e.participantIds.includes(memberId))
    );
    if (used)
      return { ok: false, error: "This member is part of existing expenses. Delete those first." };
    setGroups((cur) =>
      cur.map((g) =>
        g.id === groupId ? { ...g, members: g.members.filter((m) => m.id !== memberId) } : g
      )
    );
    return { ok: true };
  }

  function addSharedExpense(groupId, data) {
    setSharedExpenses((cur) => [...cur, { ...data, id: crypto.randomUUID(), groupId }]);
  }

  function deleteSharedExpense(id) {
    setSharedExpenses((cur) => cur.filter((e) => e.id !== id));
  }

  function loadDemoGroup() {
    const { group, expenses } = demoGroup(user.id, user.name);
    setGroups((cur) => [...cur, group]);
    setSharedExpenses((cur) => [...cur, ...expenses]);
    return group.id;
  }
  
  function resetGroups() {
  setGroups([]);
  setSharedExpenses([]);
}

  return (
    <GroupContext.Provider
      value={{
        groups, sharedExpenses, createGroup, deleteGroup, addMember, removeMember,
        addSharedExpense, deleteSharedExpense, loadDemoGroup, resetGroups,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
}

export function useGroups() {
  const ctx = useContext(GroupContext);
  if (!ctx) throw new Error("useGroups must be used inside GroupProvider");
  return ctx;
}