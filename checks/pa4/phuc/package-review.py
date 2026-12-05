"""Package the current committed checkout and bundled Vite build for PA4 review."""

import argparse
import hashlib
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile


def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root)


def forbidden(path):
    parts = path.parts
    return (
        any(part in {"node_modules", ".local", "uploads", "__pycache__"} for part in parts)
        or any(part.startswith(".env") and part != ".env.example" for part in parts)
        or path.name.endswith((".db", ".db-journal", ".sqlite", ".sqlite3"))
    )


def package(root, output):
    subprocess.run(["git", "diff", "--quiet", "HEAD", "--"], cwd=root, check=True)
    head = git(root, "rev-parse", "HEAD").decode().strip()
    metadata = Path(git(root, "rev-parse", "--absolute-git-dir").decode().strip()).resolve()
    if metadata != root / ".git" or (metadata / "objects/info/alternates").exists():
        raise SystemExit("Package from the original standalone checkout.")

    tracked = [Path(name) for name in git(root, "ls-files", "-z").decode("utf-8").split("\0") if name]
    if any(forbidden(path) for path in tracked):
        raise SystemExit("A tracked file matches the runtime or credential exclusions.")
    build = root / "client/dist"
    if not (build / "index.html").is_file() or not list((build / "assets").glob("*.js")):
        raise SystemExit("Build client/dist before packaging.")

    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "x", ZIP_DEFLATED, compresslevel=6) as archive:
        def add(path):
            if path.is_symlink() or not path.resolve().is_relative_to(root):
                raise SystemExit(f"File is outside the checkout: {path.relative_to(root)}")
            archive.write(path, path.relative_to(root).as_posix())

        for path in tracked:
            add(root / path)
        for path in sorted(build.rglob("*")):
            if path.is_file() and not forbidden(path.relative_to(root)):
                add(path)
        for name in ("HEAD", "index", "packed-refs", "shallow"):
            if (metadata / name).is_file():
                add(metadata / name)
        for directory in ("objects", "refs"):
            for path in sorted((metadata / directory).rglob("*")):
                if path.is_file():
                    add(path)
        # Preserve actual history and index without exporting local remotes, hooks or credentials.
        archive.writestr(".git/config", "[core]\n\trepositoryformatversion = 0\n\tfilemode = false\n\tbare = false\n\tautocrlf = true\n")

    with ZipFile(output) as archive:
        if archive.testzip() is not None:
            raise SystemExit("ZIP integrity check failed.")
        required = {".git/HEAD", "server/.env.example", "server/package-lock.json", "mock/data/demo-cv.pdf",
                    "client/dist/index.html", "AGENTS.md", "BACKEND.md", "brief.md", "AI-LOG.md"}
        if not required.issubset(archive.namelist()):
            raise SystemExit("ZIP is missing a required review file.")
    with output.open("rb") as handle:
        sha = hashlib.file_digest(handle, "sha256").hexdigest()
    print(f"Revision: {head}\nSHA-256: {sha}\nZIP: {output}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="New review ZIP path")
    options = parser.parse_args()
    package(Path(__file__).resolve().parents[3], options.output.resolve())
