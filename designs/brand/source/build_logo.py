"""Build the VFSB logo set from editable masters.

    python build_logo.py            (run from anywhere; paths are relative to this file)

Needs: fonttools[woff], uharfbuzz.

What it does, for every master in ./masters/:
  1. Puts the traced bowler (./bowler-silhouette-side.svg) into #bowler, scaled to the
     emblem's local box, and removes the old separate #ball (the silhouette has its own).
     In the mono badge it also redraws #bowler-halo, the knock-out that separates the
     figure from the slanted shape.
  2. Converts every <text> (straight or on a circular <textPath>) to glyph outlines,
     shaped with HarfBuzz so kerning matches browsers, and drops the @font-face rules.
  3. Trims the viewBox of horizontal lockups to the ink of the name.
The masters keep live text, so wording and spacing stay editable there. Outputs are
written to ../ (designs/brand/).
"""
from __future__ import annotations

import copy
import io
import math
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
MASTERS = HERE / "masters"
OUT = HERE.parent
FONTS = HERE.parents[1] / "assets" / "fonts"
SILHOUETTE = HERE / "bowler-silhouette-side.svg"

SVG_NS = "http://www.w3.org/2000/svg"
XLINK_NS = "http://www.w3.org/1999/xlink"
ET.register_namespace("", SVG_NS)
ET.register_namespace("xlink", XLINK_NS)
Q = lambda tag: f"{{{SVG_NS}}}{tag}"  # noqa: E731

# Bowler placement in the emblem's local coordinates (same in every file):
# feet on the floor line y = 98, figure height 189, left edge x = -122.
BOWLER_X, BOWLER_Y, BOWLER_H = -122.0, -91.0, 189.0
HALO = 12.0  # mono knock-out width around the figure, local units

FONT_FILES = {
    ("e-Ukraine Head", 700): "e-UkraineHead-Bold.woff2",
    ("e-Ukraine Head", 500): "e-UkraineHead-Medium.woff2",
    ("e-Ukraine", 700): "e-Ukraine-Bold.woff2",
    ("e-Ukraine", 500): "e-Ukraine-Medium.woff2",
    ("e-Ukraine", 400): "e-Ukraine-Regular.woff2",
}


class Font:
    _cache: dict[str, "Font"] = {}

    def __init__(self, path: Path):
        self.tt = TTFont(path)
        buf = io.BytesIO()
        self.tt.flavor = None
        self.tt.save(buf)
        self.hb_font = hb.Font(hb.Face(buf.getvalue()))
        self.upm = self.tt["head"].unitsPerEm
        self.glyphs = self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder()

    @classmethod
    def get(cls, family: str, weight: int) -> "Font":
        name = FONT_FILES[(family, weight)]
        if name not in cls._cache:
            cls._cache[name] = Font(FONTS / name)
        return cls._cache[name]

    def shape(self, text: str):
        """Return [(glyph_name, advance_units, x_offset, y_offset)] with kerning applied."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb_font, buf, {"kern": True, "liga": True})
        return [
            (self.order[info.codepoint], pos.x_advance, pos.x_offset, pos.y_offset)
            for info, pos in zip(buf.glyph_infos, buf.glyph_positions)
        ]

    def glyph_path(self, name: str, transform) -> str:
        pen = SVGPathPen(self.glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        self.glyphs[name].draw(TransformPen(pen, transform))
        return pen.getCommands()

    def glyph_bounds(self, name: str, transform):
        pen = BoundsPen(self.glyphs)
        self.glyphs[name].draw(TransformPen(pen, transform))
        return pen.bounds


def text_style(el: ET.Element, parent_style: dict | None = None) -> dict:
    st = dict(parent_style or {})
    fam = el.get("font-family")
    if fam:
        st["family"] = "e-Ukraine Head" if "e-Ukraine Head" in fam else "e-Ukraine"
    for key, attr, conv in (
        ("weight", "font-weight", int),
        ("size", "font-size", float),
        ("ls", "letter-spacing", float),
        ("anchor", "text-anchor", str),
    ):
        if el.get(attr) is not None:
            st[key] = conv(el.get(attr))
    st.setdefault("weight", 400)
    st.setdefault("ls", 0.0)
    st.setdefault("anchor", "start")
    return st


def run_glyphs(font: Font, text: str, size: float, ls: float):
    """Glyphs of one run with positions along the baseline, in px. Returns (items, width)."""
    s = size / font.upm
    items, pen_x = [], 0.0
    for name, adv, xo, yo in font.shape(text):
        items.append((name, pen_x + xo * s, yo * s, adv * s))
        pen_x += adv * s + ls
    width = pen_x - ls if items else 0.0  # no trailing letter-spacing
    return items, width


def outline_straight(el: ET.Element, st: dict, x: float, y: float, text: str):
    font = Font.get(st["family"], st["weight"])
    s = st["size"] / font.upm
    items, width = run_glyphs(font, text, st["size"], st["ls"])
    if st["anchor"] == "middle":
        x -= width / 2
    elif st["anchor"] == "end":
        x -= width
    d, xmax = [], -math.inf
    for name, gx, gy, _adv in items:
        t = (s, 0, 0, -s, x + gx, y - gy)
        d.append(font.glyph_path(name, t))
        b = font.glyph_bounds(name, t)
        if b:
            xmax = max(xmax, b[2])
    return " ".join(p for p in d if p), xmax


def parse_arc(d: str):
    """'M x0 y0 A r r 0 0 sweep x1 y1' -> centre, radius, start angle, direction."""
    nums = [float(v) for v in re.findall(r"-?\d*\.?\d+(?:e-?\d+)?", d)]
    x0, y0, r, _r2, _rot, _large, sweep, x1, y1 = nums[:9]
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2  # the masters use half-circle arcs
    a0 = math.atan2(y0 - cy, x0 - cx)
    direction = 1 if sweep == 1 else -1
    return cx, cy, r, a0, direction


def outline_on_arc(st: dict, text: str, arc_d: str, start_offset: str):
    font = Font.get(st["family"], st["weight"])
    s = st["size"] / font.upm
    cx, cy, r, a0, direction = parse_arc(arc_d)
    length = math.pi * r
    items, width = run_glyphs(font, text, st["size"], st["ls"])
    offset = float(start_offset.rstrip("%")) / 100 * length if start_offset.endswith("%") else float(start_offset)
    if st["anchor"] == "middle":
        offset -= width / 2
    elif st["anchor"] == "end":
        offset -= width
    d = []
    for name, gx, gy, adv in items:
        mid = offset + gx + adv / 2  # glyph midpoint along the path (SVG textPath rule)
        a = a0 + direction * mid / r
        px, py = cx + r * math.cos(a), cy + r * math.sin(a)
        tx, ty = -direction * math.sin(a), direction * math.cos(a)  # unit tangent
        nx, ny = ty, -tx  # glyph "up" (left of travel direction, y-down)
        # glyph unit (u, v) -> point: P + tangent*(u*s - adv/2) + up*(v*s + gy)
        t = (tx * s, ty * s, nx * s, ny * s,
             px - tx * adv / 2 + nx * gy, py - ty * adv / 2 + ny * gy)
        d.append(font.glyph_path(name, t))
    return " ".join(p for p in d if p)


def by_id(root: ET.Element, ident: str):
    for parent in root.iter():
        for child in list(parent):
            if child.get("id") == ident:
                return parent, child
    return None, None


def silhouette_children():
    sil = ET.parse(SILHOUETTE).getroot()
    vb = [float(v) for v in sil.get("viewBox").split()]
    group = sil.find(f".//{Q('g')}[@id='bowler']")
    shapes = [copy.deepcopy(c) for c in group]
    for c in shapes:
        c.attrib.pop("fill", None)
    k = BOWLER_H / vb[3]
    return shapes, k


def place_bowler(root: ET.Element, mono: bool):
    shapes, k = silhouette_children()
    _, bowler = by_id(root, "bowler")
    for c in list(bowler):
        bowler.remove(c)
    bowler.set("fill-rule", "evenodd")
    g = ET.SubElement(bowler, Q("g"), {"transform": f"translate({BOWLER_X:g} {BOWLER_Y:g}) scale({k:.6f})"})
    g.extend(copy.deepcopy(shapes))
    ball_parent, ball = by_id(root, "ball")
    if ball is not None:
        ball_parent.remove(ball)
    if mono:
        _, halo = by_id(root, "bowler-halo")
        for c in list(halo):
            halo.remove(c)
        hg = ET.SubElement(halo, Q("g"), {
            "transform": f"translate({BOWLER_X:g} {BOWLER_Y:g}) scale({k:.6f})",
            "fill": "#000000", "stroke": "#000000",
            "stroke-width": f"{2 * HALO / k:.1f}", "stroke-linejoin": "round",
        })
        halo_shapes = copy.deepcopy(shapes)
        for c in halo_shapes:
            c.attrib.pop("id", None)  # ids stay unique: the figure itself keeps them
        hg.extend(halo_shapes)
        hp, ball_halo = by_id(root, "ball-halo")
        if ball_halo is not None:
            hp.remove(ball_halo)


def outline_texts(root: ET.Element):
    defs = root.find(Q("defs"))
    arcs = {p.get("id"): p.get("d") for p in root.iter(Q("path")) if p.get("id")}
    name_right = -math.inf
    for parent in list(root.iter()):
        for el in list(parent):
            if el.tag != Q("text"):
                continue
            st = text_style(el)
            out = ET.Element(Q("path"))
            if el.get("id"):
                out.set("id", el.get("id"))
            out.set("fill", el.get("fill", "currentColor"))
            tp = el.find(Q("textPath"))
            if tp is not None:
                href = (tp.get("href") or tp.get(f"{{{XLINK_NS}}}href")).lstrip("#")
                out.set("d", outline_on_arc(st, tp.text.strip(), arcs[href], tp.get("startOffset", "0")))
            else:
                parts, xmax = [], -math.inf
                spans = el.findall(Q("tspan")) or [el]
                for sp in spans:
                    sst = text_style(sp, st)
                    d, right = outline_straight(sp, sst, float(sp.get("x", el.get("x", 0))),
                                                float(sp.get("y", el.get("y", 0))), (sp.text or "").strip())
                    parts.append(d)
                    xmax = max(xmax, right)
                out.set("d", " ".join(parts))
                name_right = max(name_right, xmax)  # rightmost straight text sets the lockup width
            parent.insert(list(parent).index(el), out)
            parent.remove(el)
    # fonts and arc guides are no longer needed
    if defs is not None:
        for c in list(defs):
            if c.tag == Q("style") or (c.tag == Q("path") and c.get("id", "").endswith(("arc-top", "arc-bottom"))):
                defs.remove(c)
        if not list(defs):
            root.remove(defs)
    return name_right


def main():
    for master in sorted(MASTERS.glob("*.svg")):
        tree = ET.parse(master, parser=ET.XMLParser(target=ET.TreeBuilder(insert_comments=True)))
        root = tree.getroot()
        place_bowler(root, mono="mono" in master.name)
        tree.write(master, encoding="unicode", xml_declaration=False)  # masters keep live text
        name_right = outline_texts(root)
        if "lockup" in master.name and name_right > 0:
            x0, y0, _w, h = (float(v) for v in root.get("viewBox").split())
            w = math.ceil(name_right + 2)
            root.set("viewBox", f"{x0:g} {y0:g} {w} {h:g}")
            root.set("width", str(w))
        # strip editing notes from outputs; keep the <title>
        for parent in list(root.iter()):
            for c in list(parent):
                if c.tag is ET.Comment:
                    parent.remove(c)
        ET.indent(tree, space="  ")
        (OUT / master.name).write_text(ET.tostring(root, encoding="unicode") + "\n")
        print(f"built {master.name}")


if __name__ == "__main__":
    main()
