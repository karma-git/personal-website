#!/usr/bin/env python3
"""
Migrate MkDocs-Material docs to Docusaurus 3.
"""

import os
import re
import shutil
from pathlib import Path

SRC = Path("/Users/ahorbach/tech/kb-public/documentation/docs")
DST = Path("/Users/ahorbach/tech/kb-v2")

# Source dir → Destination dir (relative to DST)
DIR_MAP = {
    "devops":   "docs/DevOps",
    "cncf":     "docs/CNCF",
    "kke":      "docs/KKE",
    "sre/notes": "docs/observability",   # notes only; sre-book-1 already exists
    "docops":   "docs/DocOps",
    "blog":     "blog",
    "home":     "docs",                  # career.md etc
}

# Files/dirs to skip entirely
SKIP = {
    "home/index.md",   # root landing page, keep Docusaurus intro.md
    "home/tags.md",
    "index.md",
    "docops/index.md", # sample mkdocs, not real content
    "sre/sre-book-1",  # already migrated in observability/sre-book-1
}


# ── Conversions ────────────────────────────────────────────────────────────────

def convert_frontmatter(text: str) -> str:
    """Remove comments: true, keep everything else."""
    return re.sub(r"^comments:\s*true\s*\n", "", text, flags=re.MULTILINE)


def convert_admonitions(text: str) -> str:
    """
    Convert MkDocs admonitions to Docusaurus callouts.
    !!! type "Title"  →  :::type[Title]
    !!! type          →  :::type
    ??? type "Title"  →  :::note[Title] (collapsible becomes regular, mark with [details])
    """
    type_map = {
        "note": "note", "info": "info", "tip": "tip",
        "warning": "warning", "danger": "danger", "caution": "caution",
        "quote": "note", "abstract": "info", "example": "info",
        "success": "tip", "failure": "danger", "bug": "danger",
        "question": "info",
    }

    lines = text.split("\n")
    result = []
    i = 0

    while i < len(lines):
        line = lines[i]

        # Match !!! type or ??? type
        m = re.match(r'^(\?\?\?|!!!) (\w+)\s*(?:"([^"]*)")?', line)
        if m:
            collapsible = m.group(1) == "???"
            raw_type = m.group(2).lower()
            title = m.group(3)
            doc_type = type_map.get(raw_type, "note")

            # Build opening tag
            if title:
                open_tag = f":::{doc_type}[{title}]"
            elif collapsible:
                open_tag = f":::{doc_type}[{raw_type.capitalize()}]"
            else:
                open_tag = f":::{doc_type}"

            result.append(open_tag)

            # Collect indented body (4 spaces)
            i += 1
            while i < len(lines) and (lines[i].startswith("    ") or lines[i].strip() == ""):
                body_line = lines[i]
                if body_line.startswith("    "):
                    result.append(body_line[4:])
                else:
                    result.append(body_line)
                i += 1
            result.append(":::")
            continue

        result.append(line)
        i += 1

    return "\n".join(result)


def convert_tabs(text: str) -> str:
    """
    Convert MkDocs pymdownx.tabbed syntax to Docusaurus <Tabs> JSX.
    Adds import at top if tabs are found.
    """
    if not re.search(r'^=== "', text, re.MULTILINE):
        return text

    lines = text.split("\n")
    result = []
    i = 0
    needs_import = False

    while i < len(lines):
        line = lines[i]

        # Detect start of a tab group
        if re.match(r'^=== "', line):
            needs_import = True
            tab_items = []

            # Collect all consecutive tabs
            while i < len(lines) and re.match(r'^=== "', lines[i]):
                m = re.match(r'^=== "([^"]*)"', lines[i])
                label = m.group(1)
                i += 1

                # Collect indented body, tracking code fences so blank lines inside fences don't break early
                body_lines = []
                in_fence = False
                fence_marker = ""
                while i < len(lines):
                    line = lines[i]
                    # Track fence open/close
                    fence_m = re.match(r'^    (```+|~~~+)', line)
                    if fence_m:
                        marker = fence_m.group(1)
                        if not in_fence:
                            in_fence = True
                            fence_marker = marker
                        elif marker.startswith(fence_marker):
                            in_fence = False
                            fence_marker = ""
                    # Stop if not indented and not inside a fence (blank lines ok inside fence)
                    if not line.startswith("    ") and line.strip() != "":
                        if not in_fence:
                            break
                    if line.strip() == "" and not in_fence:
                        # Peek ahead: if next non-empty line is a new tab or not indented, stop
                        j = i + 1
                        while j < len(lines) and lines[j].strip() == "":
                            j += 1
                        if j >= len(lines) or (not lines[j].startswith("    ") and not re.match(r'^=== "', lines[j])):
                            break
                    if line.startswith("    "):
                        body_lines.append(line[4:])
                    else:
                        body_lines.append(line)
                    i += 1

                # Strip trailing empty lines
                while body_lines and body_lines[-1].strip() == "":
                    body_lines.pop()

                tab_items.append((label, body_lines))

            # Emit <Tabs>
            result.append("")
            result.append("<Tabs>")
            for label, body in tab_items:
                value = re.sub(r"[^a-z0-9]+", "-", label.lower()).strip("-")
                result.append(f'<TabItem value="{value}" label="{label}">')
                result.append("")
                result.extend(body)
                result.append("")
                result.append("</TabItem>")
            result.append("</Tabs>")
            result.append("")
            continue

        result.append(line)
        i += 1

    text = "\n".join(result)

    if needs_import:
        import_block = (
            "import Tabs from '@theme/Tabs';\n"
            "import TabItem from '@theme/TabItem';\n"
        )
        # Insert after frontmatter if present
        if text.startswith("---"):
            end = text.find("---", 3)
            if end != -1:
                end = text.find("\n", end) + 1
                text = text[:end] + "\n" + import_block + text[end:]
            else:
                text = import_block + "\n" + text
        else:
            text = import_block + "\n" + text

    return text


def convert_code_highlights(text: str) -> str:
    """
    Convert MkDocs hl_lines="2 3" to Docusaurus {2,3} in fences.
    Also strip 'title="..."' from fence (Docusaurus supports it natively but differently).
    """
    def replace_fence(m):
        lang = m.group(1) or ""
        attrs = m.group(2) or ""
        hl = re.search(r'hl_lines="([^"]*)"', attrs)
        title = re.search(r'title="([^"]*)"', attrs)

        new_fence = f"```{lang}"
        if hl:
            nums = hl.group(1).split()
            # Convert to Docusaurus range syntax
            ranges = []
            for n in nums:
                ranges.append(n)
            new_fence += " {" + ",".join(ranges) + "}"
        if title:
            new_fence += f' title="{title.group(1)}"'
        return new_fence

    return re.sub(r"^```(\w*)\s+((?:hl_lines|title)=\"[^\"]*\"(?:\s+(?:hl_lines|title)=\"[^\"]*\")*)", replace_fence, text, flags=re.MULTILINE)


def convert_blog_frontmatter(text: str, filename: str) -> str:
    """Add date and authors to blog front matter if missing."""
    # Extract date from filename like 2023-06-24-slug.md
    m = re.match(r"(\d{4}-\d{2}-\d{2})", filename)
    date = m.group(1) if m else None

    if not text.startswith("---"):
        fm = "---\n"
        if date:
            fm += f"date: {date}\n"
        fm += "---\n\n"
        return fm + text

    # Already has frontmatter - add date if missing
    end = text.find("---", 3)
    if end == -1:
        return text
    fm = text[:end + 3]
    rest = text[end + 3:]

    if date and "date:" not in fm:
        fm = fm[:-3] + f"date: {date}\n---"

    return fm + rest


def process_file(src_path: Path, dst_path: Path, is_blog: bool = False) -> None:
    dst_path.parent.mkdir(parents=True, exist_ok=True)

    text = src_path.read_text(encoding="utf-8")

    text = convert_frontmatter(text)
    text = convert_admonitions(text)
    text = convert_tabs(text)
    text = convert_code_highlights(text)

    if is_blog:
        text = convert_blog_frontmatter(text, src_path.name)

    dst_path.write_text(text, encoding="utf-8")
    print(f"  ✓ {src_path.relative_to(SRC)} → {dst_path.relative_to(DST)}")


# ── Main ───────────────────────────────────────────────────────────────────────

def should_skip(rel: Path) -> bool:
    rel_str = str(rel)
    for skip in SKIP:
        if rel_str == skip or rel_str.startswith(skip + "/") or rel_str.startswith(skip + os.sep):
            return True
    return False


def migrate():
    copied = 0
    skipped = 0

    for src_file in sorted(SRC.rglob("*.md")):
        rel = src_file.relative_to(SRC)
        rel_str = str(rel)

        if should_skip(rel):
            print(f"  - SKIP {rel_str}")
            skipped += 1
            continue

        # Find destination mapping
        dst_rel = None
        is_blog = False

        for src_prefix, dst_prefix in DIR_MAP.items():
            src_prefix_path = Path(src_prefix)
            try:
                suffix = rel.relative_to(src_prefix_path)
                dst_rel = Path(dst_prefix) / suffix
                is_blog = dst_prefix == "blog"
                break
            except ValueError:
                continue

        if dst_rel is None:
            print(f"  ? UNMAPPED {rel_str}")
            skipped += 1
            continue

        dst_file = DST / dst_rel

        # Don't overwrite existing files (existing Docusaurus content wins)
        if dst_file.exists():
            print(f"  ~ EXISTS, skip {dst_rel}")
            skipped += 1
            continue

        process_file(src_file, dst_file, is_blog=is_blog)
        copied += 1

    print(f"\nDone: {copied} copied, {skipped} skipped")


if __name__ == "__main__":
    migrate()
