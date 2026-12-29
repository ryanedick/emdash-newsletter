/**
 * Allowlist HTML cleaner for issue bodies shown on the site (the web archive).
 * Mail apps drop scripts themselves; a browser on the site's own origin doesn't.
 * Every tag is rebuilt from known names and quoted attributes, so nothing the
 * parser misreads can come through as markup.
 */
import { escapeHtml } from "../util.ts";

const words = (s: string) => new Set(s.split(" "));

const TAGS = words(
	"a abbr article aside b big blockquote br caption center cite code col colgroup dd del details div dl dt em figcaption figure font footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd li mark ol p pre q s samp section small span strike strong sub summary sup table tbody td tfoot th thead tr tt u ul",
);
const ATTRS = words(
	"align alt aria-hidden aria-label bgcolor border cellpadding cellspacing class color colspan dir face height href lang rel role rowspan size span src start style target title valign width",
);
/** Tags dropped together with everything inside them. */
const RAW = words("embed iframe math noembed noframes noscript object plaintext script select style svg template textarea title xmp");

const TAG = /<(\/?)([a-z][a-z0-9:-]*)((?:[^<>"']|"[^"]*"|'[^']*')*)>/iy;
const ATTR = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g;

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(s: string): string {
	return s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(amp|lt|gt|quot|apos));?/gi, (_, dec?: string, hex?: string, name?: string) => {
		if (name) return ENTITIES[name.toLowerCase()];
		const code = dec ? Number.parseInt(dec, 10) : Number.parseInt(hex as string, 16);
		return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
	});
}

/** The URL, unless it has a scheme other than http(s), mailto or tel. */
function cleanUrl(raw: string): string | null {
	// Browsers ignore spaces and control characters inside a scheme.
	const url = decode(raw).trim();
	const scheme = /^([^/?#]*?):/.exec(url.replace(/[\u0000-\u0020]/g, ""));
	return scheme && !/^(https?|mailto|tel)$/i.test(scheme[1]) ? null : url;
}

function attributes(src: string): string {
	let out = "";
	const seen = new Set<string>();
	for (const m of src.matchAll(ATTR)) {
		const name = m[1].toLowerCase();
		if (!ATTRS.has(name) || seen.has(name)) continue;
		seen.add(name);
		const raw = m[2] ?? m[3] ?? m[4] ?? "";
		if (name === "href" || name === "src") {
			const url = cleanUrl(raw);
			if (url !== null) out += ` ${name}="${escapeHtml(url)}"`;
		} else out += ` ${name}="${raw.replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`;
	}
	return out;
}

export function sanitizeHtml(html: string): string {
	let out = "";
	let i = 0;
	while (i < html.length) {
		const lt = html.indexOf("<", i);
		if (lt < 0) return out + html.slice(i);
		out += html.slice(i, lt);
		if (html.startsWith("<!--", lt)) {
			const end = html.indexOf("-->", lt + 4);
			i = end < 0 ? html.length : end + 3;
			continue;
		}
		TAG.lastIndex = lt;
		const m = TAG.exec(html);
		if (!m) {
			// `<!doctype …>` is dropped; any other lone "<" is text.
			const doctype = /^<![^>]*>/.exec(html.slice(lt, lt + 300));
			if (!doctype) out += "&lt;";
			i = lt + (doctype?.[0].length ?? 1);
			continue;
		}
		i = TAG.lastIndex;
		const name = m[2].toLowerCase();
		if (RAW.has(name) && !m[1]) {
			const close = new RegExp(`</${name}[^>]*>`, "gi");
			close.lastIndex = i;
			i = close.test(html) ? close.lastIndex : html.length;
		} else if (TAGS.has(name)) out += m[1] ? `</${name}>` : `<${name}${attributes(m[3])}>`;
	}
	return out;
}
