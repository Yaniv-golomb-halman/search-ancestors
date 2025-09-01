import { getAllItems, getItemById, Item } from '../data/data.service';

export interface SearchResult {
  amount: number;
  familyMembers: Item[];
}

export function findItems(search: string | undefined, offset: number, limit: number): SearchResult {
  const allItems = getAllItems();

  const filteredItems = search
    ? allItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
    : allItems;

  const paginatedItems = filteredItems.slice(offset, offset + limit);

  return {
    amount: filteredItems.length,
    familyMembers: paginatedItems,
  };
}

export interface Ancestor {
  id: string;
  name: string;
  generation: number;
}

export function getAncestors(
  familyMemberId: string,
  generation = 0,
  set = new Set(),
): Ancestor[] | null {
  let familyMember = getItemById(familyMemberId);
  if (!familyMember) return null;

  if (set.has(familyMemberId)) {
    throw new Error('family tree is circular');
  }

  set.add(familyMemberId);
  const parents = familyMember.parents
    .map((parentId) => getAncestors(parentId, generation + 1, set))
    .filter((parent) => !!parent)
    .flat();
  set.delete(familyMemberId);

  if (generation === 0) return parents;

  return [{ id: familyMemberId, name: familyMember.name, generation: generation }, ...parents];
}

export function getUniqueAncestors(familyMemberId: string): Ancestor[] {
  const ancestors = getAncestors(familyMemberId) || [];

  const map = new Map<string, Ancestor>();

  ancestors.forEach((ancestor) => {
    if (!map.has(ancestor.id)) {
      map.set(ancestor.id, ancestor);
    } else {
      const existing = map.get(ancestor.id)!;
      if (ancestor.generation < existing.generation) {
        map.set(ancestor.id, ancestor);
      }
    }
  });

  return [...map.values()];
}
