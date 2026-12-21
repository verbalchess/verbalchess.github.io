// Older browsers still in use (Henry, Dec 21: an Android 11 phone whose WebView is Chrome 90):
// .at() came in Chrome 92 / Safari 15.4, Object.hasOwn in Chrome 93 / Safari 15.4. The app and
// its libraries use them, and a build target can't add methods, so they're added here, first.

function addAt(proto) {
  if (proto && !proto.at)
    Object.defineProperty(proto, "at", {
      value : function at(index) {
        const length = this.length
        let i = Math.trunc(index) || 0
        if (i < 0) i += length
        return i < 0 || i >= length ? undefined : this[i]
      },
      writable : true, configurable : true,
    })
}
addAt(Array.prototype)
addAt(String.prototype)
for (const name of ["Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array",
                    "Int32Array", "Uint32Array", "Float32Array", "Float64Array", "BigInt64Array", "BigUint64Array"])
  if (globalThis[name])
    addAt(Object.getPrototypeOf(globalThis[name].prototype) || globalThis[name].prototype)

if (!Object.hasOwn)
  Object.defineProperty(Object, "hasOwn", {
    value : (object, key) => Object.prototype.hasOwnProperty.call(object, key),
    writable : true, configurable : true,
  })
