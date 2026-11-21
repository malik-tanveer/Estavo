import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class LocalStore {
  constructor() {
    this.data = {
      users: [],
      organizations: [],
      properties: [],
      units: [],
      tenants: [],
      leases: [],
      rentInvoices: [],
      payments: [],
      expenses: [],
      maintenanceRequests: [],
      listings: [],
      inquiries: [],
      favorites: [],
      notifications: [],
      activityLogs: [],
      platformSettings: {},
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        this.data = { ...this.data, ...JSON.parse(raw) };
      } else {
        this.save();
      }
    } catch (e) {
      console.warn('Could not read store.json, initializing fresh store', e.message);
    }
  }

  save() {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to save store.json', e.message);
    }
  }

  getList(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }

  getCollection(name) {
    const self = this;

    return {
      find(filter = {}) {
        return {
          sort(sortCriteria = {}) {
            let results = LocalStore.filterList(self.getList(name), filter);
            results = LocalStore.sortList(results, sortCriteria);
            return {
              limit(n) {
                return results.slice(0, n);
              },
              toArray() {
                return results;
              },
              then(resolve) {
                return Promise.resolve(results).then(resolve);
              },
            };
          },
          limit(n) {
            const results = LocalStore.filterList(self.getList(name), filter).slice(0, n);
            return Promise.resolve(results);
          },
          then(resolve) {
            return Promise.resolve(LocalStore.filterList(self.getList(name), filter)).then(resolve);
          },
        };
      },

      async findOne(filter = {}) {
        const results = LocalStore.filterList(self.getList(name), filter);
        return results[0] || null;
      },

      async findById(id) {
        if (!id) return null;
        return self.getList(name).find((item) => String(item._id) === String(id) || String(item.id) === String(id)) || null;
      },

      async create(doc) {
        const _id = doc._id || 'doc_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36);
        const newDoc = {
          ...doc,
          _id,
          id: _id,
          createdAt: doc.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        self.getList(name).push(newDoc);
        self.save();
        return newDoc;
      },

      async insertMany(docs) {
        const inserted = [];
        for (const d of docs) {
          const item = await this.create(d);
          inserted.push(item);
        }
        return inserted;
      },

      async findByIdAndUpdate(id, updates, options = { new: true }) {
        const list = self.getList(name);
        const index = list.findIndex((item) => String(item._id) === String(id) || String(item.id) === String(id));
        if (index === -1) return null;
        const current = list[index];
        const updated = {
          ...current,
          ...updates,
          _id: current._id,
          id: current._id,
          updatedAt: new Date().toISOString(),
        };
        list[index] = updated;
        self.save();
        return updated;
      },

      async findByIdAndDelete(id) {
        const list = self.getList(name);
        const index = list.findIndex((item) => String(item._id) === String(id) || String(item.id) === String(id));
        if (index === -1) return null;
        const deleted = list.splice(index, 1)[0];
        self.save();
        return deleted;
      },

      async deleteMany(filter = {}) {
        const list = self.getList(name);
        const beforeLen = list.length;
        self.data[name] = list.filter((item) => !LocalStore.matches(item, filter));
        self.save();
        return { deletedCount: beforeLen - self.data[name].length };
      },

      async countDocuments(filter = {}) {
        return LocalStore.filterList(self.getList(name), filter).length;
      },
    };
  }

  static matches(item, filter) {
    if (!filter || Object.keys(filter).length === 0) return true;
    for (const [key, val] of Object.entries(filter)) {
      if (val === undefined) continue;
      if (typeof val === 'object' && val !== null) {
        if ('$in' in val && Array.isArray(val.$in)) {
          if (!val.$in.includes(item[key])) return false;
        } else if ('$regex' in val) {
          const flags = val.$options || 'i';
          const reg = new RegExp(val.$regex, flags);
          if (!reg.test(String(item[key] || ''))) return false;
        } else if ('$gte' in val && Number(item[key]) < Number(val.$gte)) {
          return false;
        } else if ('$lte' in val && Number(item[key]) > Number(val.$lte)) {
          return false;
        } else if ('$ne' in val && item[key] === val.$ne) {
          return false;
        }
      } else if (String(item[key]) !== String(val)) {
        return false;
      }
    }
    return true;
  }

  static filterList(list, filter) {
    return list.filter((item) => LocalStore.matches(item, filter));
  }

  static sortList(list, sortCriteria) {
    if (!sortCriteria || Object.keys(sortCriteria).length === 0) return list;
    const [field, direction] = Object.entries(sortCriteria)[0];
    const order = direction === -1 || direction === 'desc' ? -1 : 1;
    return [...list].sort((a, b) => {
      const aVal = a[field] ?? '';
      const bVal = b[field] ?? '';
      if (aVal < bVal) return -order;
      if (aVal > bVal) return order;
      return 0;
    });
  }
}

export const localStore = new LocalStore();

export async function initDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/estavo';
  try {
    mongoose.set('strictQuery', false);
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 1500 });
    console.log(' Connected to MongoDB at:', uri);
  } catch (err) {
    console.log('ℹ️ Local MongoDB server not reachable. Utilizing persistent local document store (server/data/store.json).');
  }
}

export function getModel(name) {
  const collectionKey = name.charAt(0).toLowerCase() + name.slice(1) + (name.endsWith('s') ? '' : 's');
  return localStore.getCollection(collectionKey);
}
