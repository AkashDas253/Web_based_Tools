// Single point of contact between the JSON doc type and the central vendor
// loader (js/tools/vendor.js). No vendored libraries are needed for JSON today
// — every tool here is implemented natively. If a future JSON tool needs a
// library, register it with registerVendor('json-<lib>', loader) here and
// export a small wrapper function for the tools/components to call, so
// js/json/tools/* never imports js/tools/vendor.js directly.

export {};
