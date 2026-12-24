"""Check the campaign handoff offline with Python 3, from any directory."""
import hashlib
import json
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parent


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def check(ok, reason):
    if not ok:
        raise SystemExit("Campaign check failed: " + reason)


def main():
    files = load("campaign-manifest.json")["files"]
    indexed = {item["path"]: item for item in files}
    check(len(indexed) == len(files), "duplicate path")
    for name, item in indexed.items():
        path = (ROOT / name).resolve()
        check(ROOT.parent in path.parents and path.is_file(), name)
        raw = path.read_bytes()
        check(len(raw) == item["bytes"], "size " + name)
        check(hashlib.sha256(raw).hexdigest() == item["sha256"], "digest " + name)
        if name.endswith(".png"):
            check(raw[:8] == bytes.fromhex("89504e470d0a1a0a"), name)
            check(struct.unpack_from(">II", raw, 16) == (item["width"], item["height"]), name)
        if name.endswith(".glb"):
            magic, version, size, length, kind = struct.unpack_from("<4sIII4s", raw)
            check((magic, version, size, kind) == (b"glTF", 2, len(raw), b"JSON"), name)
            scene = json.loads(raw[20:20+length])
            check([n["name"] for n in scene["nodes"]] == item["nodes"], name)
            check(all("uri" not in b for b in scene["buffers"]), name)
            count = sum(scene["accessors"][p["indices"]]["count"] for mesh in scene["meshes"] for p in mesh["primitives"])
            check(count == item["triangles"] * 3, name)
    art = load("manifest.json")
    check(len(art) == 37 and len({x["path"] for x in art}) == 37, "art count")
    check(sum(x["path"].startswith("new/") for x in art) == 17, "new art count")
    for img in art:
        check(indexed[img["path"]]["sha256"] == img["sha256"], img["path"])
        check(all(1 <= p <= 41 for p in img["pages"]), img["path"])
    track = load("data/scene-cues.json")
    scenes = track["scenes"]
    check(track["level"] == "L03" and track["language"] == "en", "story language and level")
    check(len(scenes) == 10 and scenes[0]["start"] == 0 and scenes[-1]["end"] == track["seconds"], "story duration")
    check(all(a["end"] == b["start"] for a, b in zip(scenes, scenes[1:])), "scene continuity")
    for kind in ("audio", "captions"):
        check((ROOT / "data" / track[kind]).resolve().relative_to(ROOT).as_posix() in indexed, kind)
    captions = (ROOT / "data" / track["captions"]).read_text(encoding="utf-8").strip().split("\n\n")
    check(captions[0] == "WEBVTT" and len(captions) == 31, "30 English captions")
    words = " ".join(" ".join(c.splitlines()[2:]) for c in captions[1:])
    check(words.split() == (ROOT / "audio/Script.txt").read_text(encoding="utf-8").split(), "caption transcript")
    levels = load("data/levels.json")
    ids = ["L%02d" % i for i in range(1, 16)]
    check([x["id"] for x in levels] == ids, "level IDs")
    check([x["next"] for x in levels] == ids[1:] + [None], "level exits")
    check(len({x["environment"] for x in levels}) == 6, "environment count")
    check(len({x["act"] for x in levels}) == 5, "act count")
    check(all(x["art"] in indexed for x in levels), "missing level art")
    check(all(s["level"] in ids for s in load("data/lines.json")["scenes"]), "dialogue")
    props = load("data/props.json")
    check(len(props) == 12, "prop count")
    for key, prop in props.items():
        entry = indexed["glb/" + key + ".glb"]
        check(all(entry[k] == v for k, v in prop.items()), key)
    print(f"OK • {len(files)} files • 37 illustrations • 12 GLBs • 15 levels • 6 environments")


if __name__ == "__main__":
    main()
