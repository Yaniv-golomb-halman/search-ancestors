import axios from 'axios';

export interface Item {
  id: string;
  name: string;
  parents: string[];
}

const ancestorsUrl =
  'https://gist.githubusercontent.com/roypeled/421301e327e05d82fa07e112b9431887/raw/2d01ebe1a07b104acac2fa8c5ba6adc9fcafb1c1/family_tree';

let items: Item[];
let itemsById: Map<string, Item>;

const loadFamilyMembers = async () => {
  const response = await axios.get<Item[]>(ancestorsUrl);
  items = response.data.map((item) => ({
    ...item,
    id: item.id.toString(),
    parents: item.parents.map((parent) => parent.toString()),
  }));
  itemsById = new Map<string, Item>(items.map((item) => [item.id, item]));
};

export const loadAncestors = async () => {
  await loadFamilyMembers();
};

export const getAllItems = (): Item[] => {
  return items;
};

export const getItemById = (id: string): Item | undefined => {
  return itemsById.get(id);
};
