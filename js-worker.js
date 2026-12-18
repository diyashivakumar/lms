self.onmessage = ({ data }) => {
  try {
    self.postMessage({ type: 'ready' });
    const results = [];
    for (const test of data.tests) {
      const inputStr = String(test.input ?? '');
      const logs = [];
      let error = null;
      const fakeFs = {
        readFileSync: () => inputStr
      };
      const fakeRequire = (mod) => {
        if (mod === 'fs') return fakeFs;
        throw new Error(`Module '${mod}' is not available in browser sandbox`);
      };
      const fakeConsole = {
        log: (...args) => logs.push(args.map((a) => String(a)).join(' ')),
        error: (...args) => logs.push(args.map((a) => String(a)).join(' '))
      };
      try {
        const fn = new Function('require', 'console', data.code);
        fn(fakeRequire, fakeConsole);
      } catch (err) {
        error = err && err.stack ? String(err.stack) : String(err);
      }
      results.push({ output: logs.join('\n'), error });
    }
    self.postMessage({ type: 'result', results });
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err) });
  }
};

