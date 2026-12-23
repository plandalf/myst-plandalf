const shop = { host: "admin.plandalf.dev", mode: "live", loadOnEveryPage: false };
const choices = {
  mode: "live test",
  align: "left center right",
  size: "compact standard wide fullscreen",
  frame: "modal slideout bottom fullscreen",
};
function check(input, allowed, file) {
  for (const [key, value] of Object.entries(input)) {
    if (!Object.hasOwn(allowed, key))
      throw Error(file + " use only " + Object.keys(allowed).join(", "));
    const rule = allowed[key];
    if (rule && (typeof value !== "string" || !value || !rule.split(" ").includes(value)))
      throw Error(file + " choose " + key + " from " + rule);
  }
}
function settings(input = {}, file) {
  check(input, { host: null, mode: choices.mode, loadOnEveryPage: null }, file);
  const {
    host = "admin.plandalf.dev",
    mode = "live",
    loadOnEveryPage = false,
  } = input;
  if (
    typeof host !== "string" ||
    host.length > 253 ||
    !/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(host)
  )
    throw Error(file + " use a host like shop.plandalf.dev");
  if (typeof loadOnEveryPage !== "boolean")
    throw Error(file + " set loadOnEveryPage to true or false");
  return {
    mode,
    loadOnEveryPage,
    src: "https://" + host.toLowerCase() + "/js/plandalf-sdk.js",
  };
}
function element(kind, input, config, file) {
  const buy = kind === "BuyButton",
    timer = kind === "DeadlineTimer";
  check(
    input,
    {
      ...(timer ? {timer: null} : {link: null}),
      ...(buy
        ? { ...choices, label: null, timer: null, className: null }
        : timer
          ? { frame: "inline bar banner" }
          : { mode: choices.mode }),
    },
    file,
  );
  let {
    [timer ? "timer" : "link"]: slug,
    mode = config.mode,
    label = "Buy now",
    align = "left",
    className = "plandalf-buy",
  } = input;
  if (
    !timer &&
    typeof slug === "string" &&
    /^https?:\/\/[^/\s?#]+\/[^\s]*$/i.test(slug)
  ) {
    try {
      const url = new URL(slug);
      if (slug.includes("\\") || url.username || url.password) throw Error();
      slug = url.pathname.split("/").filter(Boolean).pop();
    } catch {
      slug = "";
    }
  }
  const valid = (s) => typeof s === "string" && /^[a-z0-9_-]+$/i.test(s);
  if (!valid(slug) || ("timer" in input && !valid(input.timer)))
    throw Error(file + " use a slug like spring-sale or a Checkout link");
  if (timer)
    return [
      "div",
      {
        "data-plandalf-promo": slug,
        "data-plandalf-frame": input.frame || "inline",
      },
    ];
  if (!buy)
    return [
      "div",
      {
        "data-plandalf-mount": slug,
        "data-plandalf-mode": mode,
        style: { margin: "1em 0", isolation: "isolate", width: "100%" },
      },
    ];
  if (
    typeof label !== "string" ||
    !label.trim() ||
    typeof className !== "string"
  )
    throw Error(file + " enter text for label and className");
  return [
    "button",
    {
      type: "button",
      class: className.trim(),
      "data-plandalf-present": slug,
      "data-plandalf-mode": mode,
      "data-plandalf-frame": input.frame || "modal",
      "data-plandalf-size": input.size || "standard",
      ...(input.timer && { "data-plandalf-apply-promo": input.timer }),
    },
    label,
    align,
  ];
}
const config = settings(shop, "myst-plandalf.mjs");
function widget(kind, input, file) {
  if (kind) element(kind, input, config, file);
  return { type: "anywidget", esm: "/myst-plandalf.mjs",
    id: crypto.randomUUID(), model: { kind, input } };
}

const directives = [
  ["button", "BuyButton", "Open a Plandalf Checkout", ["label","frame","size","align","class","mode","timer"]],
  ["checkout", "InlineCheckout", "Show a Plandalf Checkout in the page", ["mode"]],
  ["timer", "DeadlineTimer", "Show a Plandalf Deadline timer using your shop's own host", ["frame"]],
].map(([name, kind, doc, keys]) => ({
  name: "plandalf-" + name, doc,
  arg: { type: String, doc: name === "timer" ? "Timer slug" : "Checkout link" },
  options: Object.fromEntries(keys.map(key => [key, { type: String, doc: key }])),
  run(data, file) {
    const input = { ...data.options, [name === "timer" ? "timer" : "link"]: data.arg?.trim() };
    if ("class" in input) {
      input.className = input.class;
      delete input.class;
    }
    return [widget(kind, input, file.path)];
  }
}));

let slots = 0;
function render({ model, el }) {
  const kind = model.get("kind");
  let node;
  if (kind) {
    const [tag, attrs, label, align] = element(kind, model.get("input"), config, "Plandalf");
    node = document.createElement("div");
    const child = node.appendChild(document.createElement(tag));
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "style") Object.assign(child.style, value);
      else if (value) child.setAttribute(key, value);
    }
    if (tag === "button") {
      child.textContent = label;
      child.style.cssText = "float:none;width:auto;background:#12645d;color:white;padding:.7em 1.3em;border:0;border-radius:8px;font:inherit;cursor:pointer";
      node.style.cssText = "margin:1em 0;text-align:" + align;
    }
    // Themes draw widgets in a shadow root, where the script can't find them.
    // A slot keeps the element in the page itself.
    const host = el.getRootNode().host;
    if (host) {
      const slot = document.createElement("slot");
      slot.name = node.slot = "plandalf-" + ++slots;
      el.replaceChildren(slot);
      host.append(node);
    } else el.replaceChildren(node);
  }
  if (!document.querySelector('script[src="' + config.src + '"]')) {
    const script = document.createElement("script");
    script.async = true;
    script.src = config.src;
    document.head.append(script);
  }
  return () => {
    node?.remove();
    el.replaceChildren();
  };
}
export { settings, element };
export default {
  name: "Plandalf", authors: [{ name: "Plandalf" }], license: "MIT",
  directives, render,
  transforms: config.loadOnEveryPage ? [{
    name: "Plandalf script", stage: "document",
    plugin: () => tree => { tree.children.push(widget(null, {}, "")); }
  }] : []
};
