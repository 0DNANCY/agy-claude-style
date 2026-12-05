import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { createPricingStore } from './pricing.mjs';
import { createTelemetryDashboardReader, readLocalBrainRequests } from './telemetry-db.mjs';

if (!isMainThread) {
  const query = createTelemetryDashboardReader({
    readLocal: (options) => readLocalBrainRequests({ ...options, brainDir: workerData.brainDir }),
  });
  let sourceRevision;
  let pricingRevision;
  let pricing = createPricingStore();
  let extraRequests = [];
  parentPort.on('message', ({ id, options, nextExtra }) => {
    try {
      if (sourceRevision !== options.sshRevision) {
        sourceRevision = options.sshRevision;
        extraRequests = nextExtra || [];
      }
      if (pricingRevision !== options.pricingRevision) {
        pricingRevision = options.pricingRevision;
        pricing = createPricingStore({ cachePath: workerData.pricingCachePath });
      }
      const result = query({ ...options, extraRequests, priceLookup: pricing.lookupPrice });
      parentPort.postMessage({ id, result });
    } catch (err) {
      parentPort.postMessage({ id, error: err.message });
    }
  });
}

export function createTelemetryWorker(pricingCachePath, { brainDir } = {}) {
  let worker;
  let nextId = 0;
  let includedRequests;
  let sshRevision = 0;
  const pending = new Map();

  function stop(current, error) {
    if (!current || worker !== current) return;
    worker = null;
    includedRequests = undefined;
    for (const request of pending.values()) {
      clearTimeout(request.timer);
      request.reject(error);
    }
    pending.clear();
    void current.terminate().catch(() => {});
  }

  return {
    query({ extraRequests, ...options }) {
      if (pending.size >= 4) return Promise.reject(new Error('The dashboard reader is busy'));
      if (!worker) {
        const current = new Worker(new URL(import.meta.url), { workerData: { pricingCachePath, brainDir }, execArgv: [] });
        worker = current;
        current.on('message', ({ id, result, error }) => {
          const request = pending.get(id);
          if (!request) return;
          clearTimeout(request.timer);
          pending.delete(id);
          if (error) request.reject(new Error(error));
          else request.resolve(result);
        });
        current.on('error', (err) => stop(current, err));
        current.on('exit', () => stop(current, new Error('Dashboard reader stopped')));
        current.unref();
      }
      const current = worker;
      const id = ++nextId;
      let nextExtra;
      if (extraRequests !== includedRequests) {
        includedRequests = extraRequests;
        nextExtra = extraRequests;
        sshRevision += 1;
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => stop(current, new Error('Dashboard reader timed out')), 25_000);
        pending.set(id, { resolve, reject, timer });
        try {
          current.postMessage({ id, options: { ...options, sshRevision }, nextExtra });
        } catch (err) {
          stop(current, err);
        }
      });
    },
    close() {
      stop(worker, new Error('Dashboard reader closed'));
    },
  };
}
