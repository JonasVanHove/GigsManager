import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import {
  getPayload,
  getPinnedSetlists,
} from "@/lib/offline/db";
import { useOfflineSetlists } from "@/lib/offline/hooks";
import {
  isSetlistPinned,
  pinSetlistForOffline,
  unpinSetlistFromOffline,
} from "@/lib/offline/pin";

type StoreData = {
  keyPath?: string;
  values: Map<IDBValidKey, unknown>;
};

function createRequest<T>(read: () => T): IDBRequest<T> {
  const request = {
    result: undefined as T,
    error: null,
    onsuccess: null as ((this: IDBRequest<T>, event: Event) => unknown) | null,
    onerror: null as ((this: IDBRequest<T>, event: Event) => unknown) | null,
  };
  queueMicrotask(() => {
    request.result = read();
    request.onsuccess?.call(request as IDBRequest<T>, new Event("success"));
  });
  return request as IDBRequest<T>;
}

function createMemoryIndexedDB(): IDBFactory {
  const stores = new Map<string, StoreData>();
  const names = {
    contains: (name: string) => stores.has(name),
    item: (index: number) => Array.from(stores.keys())[index] ?? null,
    get length() {
      return stores.size;
    },
  } as unknown as DOMStringList;

  const database = {
    objectStoreNames: names,
    createObjectStore: (name: string, options?: IDBObjectStoreParameters) => {
      stores.set(name, {
        keyPath: typeof options?.keyPath === "string" ? options.keyPath : undefined,
        values: new Map(),
      });
      return {};
    },
    transaction: (name: string) => ({
      objectStore: () => {
        const store = stores.get(name);
        if (!store) throw new Error(`Unknown store ${name}`);
        return {
          put: (value: unknown, key?: IDBValidKey) =>
            createRequest(() => {
              const recordKey =
                key ??
                (store.keyPath
                  ? (value as Record<string, IDBValidKey>)[store.keyPath]
                  : undefined);
              if (recordKey === undefined) throw new Error("Missing object-store key");
              store.values.set(recordKey, value);
              return recordKey;
            }),
          get: (key: IDBValidKey) =>
            createRequest(() => store.values.get(key)),
          getAll: () =>
            createRequest(() => Array.from(store.values.values())),
          delete: (key: IDBValidKey) =>
            createRequest(() => {
              store.values.delete(key);
              return undefined;
            }),
        };
      },
    }),
    close: () => undefined,
  };

  return {
    open: () => {
      const request = {
        result: database as unknown as IDBDatabase,
        error: null,
        onsuccess: null as ((this: IDBOpenDBRequest, event: Event) => unknown) | null,
        onerror: null as ((this: IDBOpenDBRequest, event: Event) => unknown) | null,
        onupgradeneeded: null as
          | ((this: IDBOpenDBRequest, event: IDBVersionChangeEvent) => unknown)
          | null,
      };
      queueMicrotask(() => {
        request.onupgradeneeded?.call(
          request as IDBOpenDBRequest,
          new Event("upgradeneeded") as IDBVersionChangeEvent
        );
        request.onsuccess?.call(request as IDBOpenDBRequest, new Event("success"));
      });
      return request as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;
}

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalIndexedDB = Object.getOwnPropertyDescriptor(globalThis, "indexedDB");

afterEach(() => {
  vi.unstubAllGlobals();
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else Reflect.deleteProperty(globalThis, "window");
  if (originalIndexedDB) Object.defineProperty(globalThis, "indexedDB", originalIndexedDB);
  else Reflect.deleteProperty(globalThis, "indexedDB");
});

describe("offline account isolation", () => {
  it("isolates IndexedDB shadows and pinned setlists by authenticated account", async () => {
    Object.defineProperty(globalThis, "window", { configurable: true, value: {} });
    Object.defineProperty(globalThis, "indexedDB", {
      configurable: true,
      value: createMemoryIndexedDB(),
    });

    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [{ id: "account-a-setlist" }],
      } as Response)
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"));
    vi.stubGlobal("fetch", fetchMock);

    async function fetchFor(accountId: string) {
      let fetchCollection:
        | (() => Promise<{ data: Array<{ id: string }> | null; fromCache: boolean }>)
        | undefined;
      function Probe() {
        ({ fetchCollection } = useOfflineSetlists<{ id: string }>(
          async () => `token-${accountId}`,
          accountId
        ));
        return createElement("div");
      }

      renderToString(createElement(Probe));
      if (!fetchCollection) throw new Error("Offline hook was not initialized");
      return fetchCollection();
    }

    await expect(fetchFor("account-a")).resolves.toEqual({
      data: [{ id: "account-a-setlist" }],
      fromCache: false,
    });
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    await expect(getPayload("setlists:account-a")).resolves.toEqual([
      { id: "account-a-setlist" },
    ]);

    await expect(fetchFor("account-b")).resolves.toEqual({
      data: null,
      fromCache: false,
    });
    await expect(fetchFor("account-a")).resolves.toEqual({
      data: [{ id: "account-a-setlist" }],
      fromCache: true,
    });

    await pinSetlistForOffline({
      id: "setlist-shared-id",
      accountId: "account-a",
      setlist: { title: "Account A set" },
      itemAttachments: {},
      songs: [],
    });
    expect(await isSetlistPinned("setlist-shared-id", "account-a")).toBe(true);
    expect(await isSetlistPinned("setlist-shared-id", "account-b")).toBe(false);

    await pinSetlistForOffline({
      id: "setlist-shared-id",
      accountId: "account-b",
      setlist: { title: "Account B set" },
      itemAttachments: {},
      songs: [],
    });
    expect((await getPinnedSetlists("account-a")).map((record) => record.id)).toEqual([
      "account-a:setlist-shared-id",
    ]);
    expect((await getPinnedSetlists("account-b")).map((record) => record.id)).toEqual([
      "account-b:setlist-shared-id",
    ]);
    expect(await getPinnedSetlists()).toEqual([]);

    await unpinSetlistFromOffline("setlist-shared-id", "account-a");
    expect(await isSetlistPinned("setlist-shared-id", "account-a")).toBe(false);
    expect(await isSetlistPinned("setlist-shared-id", "account-b")).toBe(true);
  });
});
