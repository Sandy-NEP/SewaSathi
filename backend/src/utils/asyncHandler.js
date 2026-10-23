// Wraps every controller method so rejected promises reach Express's error handler.
export const wrap = (handlers) =>
  Object.fromEntries(
    Object.entries(handlers).map(([name, fn]) => [
      name,
      (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next),
    ])
  );
