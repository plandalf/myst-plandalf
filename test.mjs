import assert from "node:assert/strict";
import plugin, {settings} from "./myst-plandalf.mjs";
for (const host of ["plandalf.dev","bad.io","x..plandalf.dev","a.plandalf.dev/"]) {
  assert.throws(() => settings({host}, "shop"), /shop/);
}
for (const d of plugin.directives) {
  for (const arg of ["", undefined,"<img>", "https://a/"])
    assert.throws(() => d.run({arg}, {path:"bad.md"}), /bad.md/);
}
const button = plugin.directives[0];
assert.throws(() => button.run({arg:"ok", options:{timer:"!"}}, {path:"bad.md"}));
assert.equal(plugin.transforms.length, 0);
const scripts = [];
const make = tag => ({tag, style:{}, children:[], setAttribute(k,v){this[k]=v},
  appendChild(n){this.children.push(n); return n},
  append(n){this.children.push(n); n.remove=()=>this.children.splice(this.children.indexOf(n),1)},
  replaceChildren(...n){this.children=n; n.forEach(x=>x.remove=()=>this.children.splice(this.children.indexOf(x),1))}});
global.document = {
  querySelector: () => scripts[0], head:{append:s=>scripts.push(s)}, createElement: make
};
// Drawn straight into the page, then inside a theme's shadow root.
for (const host of [undefined, make("host")]) for (const d of plugin.directives) {
  const el = Object.assign(make("div"), {getRootNode: () => ({host})});
  const [w] = d.run(d===button ? {arg:"https://example.org/a/go/",options:{label:"<b>",class:""}} : {arg:"go"}, {path:"ok.md"});
  const cleanup = plugin.render({model:{get:k=>w.model[k]},el});
  const node = (host || el).children[0], child = node.children[0];
  if (host) {
    assert.equal(el.children[0].tag, "slot");
    assert.equal(el.children[0].name, node.slot);
  }
  if (d===button) {
    assert.equal(child.textContent,"<b>");
    assert.equal(child.class, undefined);
    assert.equal(child["data-plandalf-present"],"go");
  }
  cleanup();
  assert.equal((host || el).children.length, 0);
}
assert.equal(scripts.length,1);
assert.ok(scripts[0].async);
