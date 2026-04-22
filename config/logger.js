const formatArgs = (args) => {
  return args
    .map((arg) => {
      if (arg instanceof Error) {
        return arg.stack || arg.message;
      }
      if (typeof arg === "object") {
        try {
          return JSON.stringify(arg);
        } catch (_) {
          return String(arg);
        }
      }
      return String(arg);
    })
    .join(" ");
};

const log = (level, ...args) => {
  const entry = `[${new Date().toISOString()}] [${level}] ${formatArgs(args)}`;
  if (level === "ERROR") {
    console.error(entry);
    return;
  }
  console.log(entry);
};

module.exports = {
  info: (...args) => log("INFO", ...args),
  warn: (...args) => log("WARN", ...args),
  error: (...args) => log("ERROR", ...args),
  debug: (...args) => log("DEBUG", ...args),
};
