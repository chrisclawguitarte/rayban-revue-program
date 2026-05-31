var fs = require("fs");
var path = require("path");
var zlib = require("zlib");
var vm = require("vm");

var root = path.resolve(__dirname, "..");
var failures = [];

function read(name) {
  return fs.readFileSync(path.join(root, name), "utf8");
}

function assert(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

function readPngSize(name) {
  var file = fs.readFileSync(path.join(root, name));
  var signature = file.subarray(0, 8).toString("hex");
  assert(signature === "89504e470d0a1a0a", name + " is a PNG");
  return {
    width: file.readUInt32BE(16),
    height: file.readUInt32BE(20)
  };
}

function createElement(id) {
  return {
    id: id,
    textContent: "",
    innerHTML: "",
    children: [],
    style: {},
    setAttribute: function () {},
    appendChild: function (child) {
      this.children.push(child);
    },
    classList: {
      added: {},
      add: function (name) {
        this.added[name] = true;
      },
      remove: function () {},
      toggle: function () {}
    }
  };
}

var html = read("index.html");
var css = read("styles.css");
var js = read("app.js");
var serviceWorker = read("service-worker.js");
var manifest = JSON.parse(read("manifest.webmanifest"));
var pkg = JSON.parse(read("package.json"));
var ids = [
  "show-time",
  "page-count",
  "progress-bar",
  "section-label",
  "act-number",
  "act-title",
  "class-value",
  "teacher-value",
  "after-value"
];
var elements = {};
ids.forEach(function (id) {
  elements[id] = createElement(id);
});

var controls = [
  { getAttribute: function () { return "previous"; }, classList: { toggle: function () {} }, focus: function () {}, click: function () {} },
  { getAttribute: function () { return "next"; }, classList: { toggle: function () {} }, focus: function () {}, click: function () {} },
  { getAttribute: function () { return "show-12pm"; }, classList: { toggle: function () {} }, focus: function () {}, click: function () {} },
  { getAttribute: function () { return "show-5pm"; }, classList: { toggle: function () {} }, focus: function () {}, click: function () {} }
];

var context = {
  Date: Date,
  Math: Math,
  Number: Number,
  String: String,
  Array: Array,
  localStorage: {
    getItem: function () {
      return null;
    },
    setItem: function () {}
  },
  window: {
    addEventListener: function () {}
  },
  navigator: {},
  document: {
    createElement: function () {
      return createElement("");
    },
    getElementById: function (id) {
      return elements[id] || createElement(id);
    },
    querySelectorAll: function () {
      return controls;
    },
    addEventListener: function () {}
  }
};
context.window.window = context.window;
context.window.navigator = context.navigator;
context.window.document = context.document;
context.window.localStorage = context.localStorage;
context.window.RAYBAN_REVUE_PROGRAM = null;

vm.createContext(context);
vm.runInContext(js, context);
var data = context.window.RAYBAN_REVUE_PROGRAM;

assert(html.indexOf("width=600, height=600") !== -1, "viewport is fixed to 600x600");
assert(html.indexOf('rel="manifest" href="manifest.webmanifest"') !== -1, "manifest is linked");
assert(html.indexOf('rel="icon" href="favicon.png"') !== -1, "favicon is linked");
assert(html.indexOf('id="act-title"') !== -1, "act title is present");
assert(html.indexOf('id="class-value"') !== -1, "class field is present");
assert(html.indexOf('id="teacher-value"') !== -1, "teacher field is present");
assert(html.indexOf('data-action="show-12pm"') !== -1, "12PM show switch is present");
assert(html.indexOf('data-action="show-5pm"') !== -1, "5PM show switch is present");
assert(html.indexOf('class="focusable control"') !== -1, "focusable controls are present");
assert(html.indexOf('target="_blank"') === -1 && html.indexOf('target="_top"') === -1, "app UI does not use external navigation targets");

assert(css.indexOf("width: 600px") !== -1 && css.indexOf("height: 600px") !== -1, "CSS fixes the 600px canvas");
assert(css.indexOf("overflow: hidden") !== -1, "scrolling is disabled");
assert(css.indexOf("--bg: #000000") !== -1, "black page canvas is defined");
assert(css.indexOf("--focus: #44d7ff") !== -1, "visible cyan focus ring is defined");
assert(css.indexOf("min-height: 58px") !== -1, "controls have stable large targets");
assert(css.indexOf("letter-spacing: 0") !== -1, "letter spacing is not negative");

assert(js.indexOf("event.preventDefault()") !== -1, "D-pad key handling prevents default browser behavior");
assert(js.indexOf("localStorage") !== -1, "lightweight localStorage progress is present");
assert(js.indexOf("serviceWorker") !== -1, "service worker registration is present");
assert(js.indexOf("window.open") === -1, "app does not use popup navigation");
assert(js.indexOf("window.top.location") === -1, "app does not attempt blocked top-level navigation");
assert(js.indexOf("Dancers:") === -1 && js.indexOf("Dancer:") === -1, "performer list labels are omitted");
assert(!/client_secret|refresh_token|password\s*=|AIza[0-9A-Za-z_-]{20,}/.test(js), "app JS contains no secrets or API keys");
assert(data && data.shows === 2, "program has two shows");
assert(data && data.totalActs === 64, "program has 64 total acts");
assert(data && data.getShow("12pm").acts.length === 31, "12PM program has 31 acts");
assert(data && data.getShow("5pm").acts.length === 33, "5PM program has 33 acts");
assert(data && data.getAct("12pm", 14).title === "Dynamite", "12PM act 14 can render");
assert(data && data.getAct("12pm", 14).className.indexOf("K-Pop") !== -1, "12PM act 14 class is present");
assert(data && data.getAct("5pm", 2).title === "Treasure", "5PM act 2 can render");
assert(data && data.getAct("5pm", 2).className.indexOf("Intro to Hip Hop") !== -1, "5PM act 2 class is present");
assert(data && data.getAct("5pm", 33).teacher === "Beau Fournier & EDS Instructors", "5PM finale teacher is concise");

assert(manifest.name === "The Revue Program", "manifest name matches app");
assert(manifest.icons && manifest.icons[0] && manifest.icons[0].src === "favicon.png", "manifest references favicon.png");
assert(manifest.background_color === "#000000", "manifest background is black");
assert(manifest.display === "standalone", "manifest uses standalone display");

assert(serviceWorker.indexOf("rayban-revue-program-v2") !== -1, "service worker cache name is current");
["./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest", "./favicon.png"].forEach(function (asset) {
  assert(serviceWorker.indexOf(asset) !== -1, "service worker caches " + asset);
});

assert(pkg.scripts && pkg.scripts.check === "node scripts/check.js", "npm check script is present");
assert(pkg.scripts && pkg.scripts.start === "node server.js", "npm start script is present");
assert(pkg.scripts && pkg.scripts.favicon === "node scripts/make-favicon.js", "npm favicon script is present");

var size = readPngSize("favicon.png");
assert(size.width >= 53 && size.height >= 53, "favicon is larger than 52x52");

var gzipped = zlib.gzipSync(Buffer.from(js));
assert(gzipped.length < 500 * 1024, "JavaScript is under 500KB gzipped");

if (failures.length) {
  console.error("Check failed:");
  failures.forEach(function (failure) {
    console.error("- " + failure);
  });
  process.exit(1);
}

console.log("All checks passed.");
console.log("shows: " + data.shows);
console.log("total acts: " + data.totalActs);
console.log("app.js gzip bytes: " + gzipped.length);
console.log("favicon: " + size.width + "x" + size.height + " PNG");
