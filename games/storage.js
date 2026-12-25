(() => {
  const prefix = "axu:" + location.pathname.split("/").slice(-2, -1)[0] + ":";
  for (const method of ["getItem", "setItem", "removeItem"]) {
    const original = Storage.prototype[method];
    Storage.prototype[method] = function (k, ...args) {
      return original.call(this, prefix + k, ...args);
    };
  }
  Storage.prototype.clear = function () {
    for (const k of Object.keys(this)) if (k.startsWith(prefix)) delete this[k];
  };
})();
