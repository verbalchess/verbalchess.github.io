// Older browsers still in use (Henry, Dec 21: an Android 11 phone whose WebView is Chrome 90):
// .at() came in Chrome 92 / Safari 15.4, Object.hasOwn in Chrome 93 / Safari 15.4. The app and
// its libraries use them, and a build target can't add methods, so they're added here, first.
// Also findLast and findLastIndex (Chrome 97, Safari 15.4), which stopped the lessons there, and
// toSorted, toReversed and toSpliced (Chrome 110, Safari 16), which the charts use.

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

function addToArrays(name, value) {
  if (!Array.prototype[name])
    Object.defineProperty(Array.prototype, name, { value, writable : true, configurable : true })
}
addToArrays("findLastIndex", function findLastIndex(test, thisArg) {
  for (let i = this.length - 1; i >= 0; i--)
    if (test.call(thisArg, this[i], i, this))
      return i
  return -1
})
addToArrays("findLast", function findLast(test, thisArg) {
  for (let i = this.length - 1; i >= 0; i--) {
    const item = this[i]
    if (test.call(thisArg, item, i, this))
      return item
  }
  return undefined
})
addToArrays("toSorted", function toSorted(compare) { return Array.from(this).sort(compare) })
addToArrays("toReversed", function toReversed() { return Array.from(this).reverse() })
addToArrays("toSpliced", function toSpliced(...change) {
  const copy = Array.from(this)
  copy.splice(...change)
  return copy
})
