#!/usr/bin/env python3
"""Third Table — architecture diagrams as code.

Generates broken-up, landscape, portable SVG views plus a high-quality 16:9
thumbnail for the Devpost submission. Run: python tools/generate_diagrams.py

Each architecture view follows the diagram-as-code house style: consistent
2-4 colour edge legend, spline routing, ~15 nodes max, and base64-inlined icons
so every SVG renders identically on any machine.
"""
from __future__ import annotations

import os
import shutil
import sys

SKILL_SCRIPTS = r"C:\Users\Suleiman Abdulkadir\.agents\skills\diagram-as-code\scripts"
sys.path.insert(0, SKILL_SCRIPTS)


def ensure_graphviz_on_path() -> None:
    if shutil.which("dot"):
        return
    for path in (r"C:\Program Files\Graphviz\bin", r"C:\Program Files (x86)\Graphviz\bin"):
        if os.path.isfile(os.path.join(path, "dot.exe")):
            os.environ["PATH"] = path + os.pathsep + os.environ.get("PATH", "")
            return
    raise RuntimeError("Graphviz dot.exe not found")


ensure_graphviz_on_path()

from diagrams import Cluster, Diagram, Edge, Node  # noqa: E402
from diagrams.aws.general import General, Users  # noqa: E402
from diagrams.aws.network import CloudFront  # noqa: E402
from diagrams.aws.security import IAM  # noqa: E402
from diagrams.aws.storage import S3  # noqa: E402
from embed_icons_in_svg import embed_icons_in_svg  # noqa: E402

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "docs", "diagrams")
os.makedirs(OUT, exist_ok=True)

GRAPH_ATTR = {
    "dpi": "192",
    "bgcolor": "white",
    "pad": "0.6",
    "splines": "spline",
    "ranksep": "1.4",
    "nodesep": "0.5",
    "fontname": "Helvetica Neue,Helvetica,Arial,sans-serif",
    "fontsize": "16",
}
NODE_ATTR = {
    "fontsize": "11",
    "fontname": "Helvetica Neue,Helvetica,Arial,sans-serif",
}
EDGE_ATTR = {
    "fontsize": "10",
    "fontname": "Helvetica Neue,Helvetica,Arial,sans-serif",
    "penwidth": "1.4",
    "arrowsize": "0.8",
    "color": "#444444",
}

# Edge legend — used consistently across all views.
SOLID = "#333333"    # primary request / data path
ASYNC = "#888888"    # optional or one-way channel
ERROR = "#cc0000"    # blocked / rejected path
SECURE = "#10B981"   # consent / privacy boundary


def path(name: str) -> str:
    return os.path.join(OUT, name).replace("\\", "/")


def portable(name: str) -> None:
    svg = os.path.join(OUT, f"{name}.svg")
    if os.path.isfile(svg):
        embed_icons_in_svg(svg, verbose=False)
        print(f"portable: {name}.svg")


def view_request_flow() -> None:
    """View 1: public evidence acquisition and one-way worksheet import."""
    with Diagram(
        "Third Table | Request flow",
        filename=path("01-request-flow"),
        outformat=["svg", "png"],
        show=False,
        direction="LR",
        graph_attr={**GRAPH_ATTR, "ranksep": "1.8"},
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        officer = Users("Reviewer")
        console = CloudFront("Review console\nVercel + CSP")

        with Cluster("Consented publisher origins", graph_attr={"bgcolor": "#F0FFF4"}):
            foundation = General("Foundation\nF1")
            community = General("Community\nC1, C2")
            archive = General("Archive\nH1, H2")

        validator = IAM("Strict contract\nscope matcher")
        blocked = General("Excluded or blocked\nwith reason")
        worksheet = S3("Private worksheet\nseparate origin")
        solver = General("Exact integer\nsolver")
        router = General("Gemini BYOK\nrouter")

        officer >> Edge(color=SOLID, label="public question") >> console
        console >> Edge(color=SECURE, label="consent per origin") >> foundation
        console >> Edge(color=SECURE, label="consent per origin") >> community
        console >> Edge(color=ASYNC, style="dashed", label="explicit check") >> archive
        foundation >> Edge(color=SOLID, label="catalogue.json") >> validator
        community >> Edge(color=SOLID, label="catalogue.json") >> validator
        archive >> Edge(color=SOLID, label="catalogue.json") >> validator
        validator >> Edge(color=ERROR, label="mismatch") >> blocked
        validator >> Edge(color=SECURE, label="one-way snapshot") >> worksheet
        officer >> Edge(color=SECURE, label="draft total\nlocal only") >> worksheet
        worksheet >> Edge(color=SOLID) >> solver
        console >> Edge(color=ASYNC, style="dashed", label="public chat only") >> router
    portable("01-request-flow")


def view_privacy_boundary() -> None:
    """View 2: trust boundary and data map (left-to-right, no back edges)."""
    with Diagram(
        "Third Table | Privacy boundary",
        filename=path("02-privacy-boundary"),
        outformat=["svg", "png"],
        show=False,
        direction="LR",
        graph_attr={**GRAPH_ATTR, "ranksep": "1.8"},
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        officer = Users("Reviewer")
        console = CloudFront("Public console\nno draft fields")
        actions = IAM("3 read-only\nwebsite actions")
        router = General("Gemini\nrouter")
        gate = IAM("Validated public\nsnapshot only")
        worksheet = S3("Isolated worksheet\nCSP hash-pinned")
        solver = General("Draft total +\nexact solver")
        note = General("Redacted method\nnote")
        denied = General("Blocked\npostMessage · fetch\nstorage")

        officer >> Edge(color=SOLID, label="public question") >> console
        console >> Edge(color=SOLID) >> actions
        console >> Edge(color=ASYNC, style="dashed", label="public chat") >> router
        console >> Edge(color=SECURE, label="public snapshot") >> gate
        gate >> Edge(color=SECURE) >> worksheet
        officer >> Edge(color=SECURE, label="draft entry") >> worksheet
        worksheet >> Edge(color=SOLID) >> solver
        solver >> Edge(color=SECURE, label="local download") >> note
        worksheet >> Edge(color=ERROR, style="dashed", label="outbound denied") >> denied
    portable("02-privacy-boundary")


def view_revision_state() -> None:
    """View 3: immutable revision and escalation flow."""
    with Diagram(
        "Third Table | Revision and decision state",
        filename=path("03-revision-state"),
        outformat=["svg", "png"],
        show=False,
        direction="LR",
        graph_attr=GRAPH_ATTR,
        node_attr=NODE_ATTR,
        edge_attr=EDGE_ATTR,
    ):
        pub = General("Public snapshot\nrevision N")
        check = IAM("Monotonic +\nstrict schema")
        conflict = General("Provenance\nconflict")
        incomplete = General("Incomplete\nknown archive")
        baseline = S3("Exact feasible\nset B")
        minimum = General("|B| < rule?")
        prior = General("Already exposed\nescalate")
        drafts = General("Exact / band /\nthreshold / withhold")
        hold = General("Hold or refer\nno safe state")

        pub >> check
        check >> Edge(color=ERROR, label="stale or malformed") >> conflict
        check >> Edge(color=ASYNC, style="dashed", label="missing known fact") >> incomplete
        check >> Edge(color=SOLID, label="accepted") >> baseline
        baseline >> minimum
        minimum >> Edge(color=ERROR, label="yes") >> prior
        minimum >> Edge(color=SOLID, label="no") >> drafts
        drafts >> hold
        incomplete >> Edge(color=ASYNC, style="dashed") >> prior
    portable("03-revision-state")


def view_thumbnail() -> None:
    """High-quality 16:9 thumbnail SVG drawn as four aligned evidence columns."""
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="Third Table: 18, 1, 7, 3 possible Grade 7 counts">
  <defs>
    <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F7F7F1"/><stop offset="1" stop-color="#EFEFE6"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#06665B"/><stop offset="1" stop-color="#0B8A7B"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="14" flood-color="#172F30" flood-opacity="0.10"/>
    </filter>
  </defs>
  <rect width="1600" height="900" fill="url(#paper)"/>
  <rect x="0" y="0" width="1600" height="12" fill="url(#accent)"/>
  <g font-family="Georgia, 'Times New Roman', serif" fill="#172F30">
    <text x="90" y="112" font-size="30" letter-spacing="0.5">▥ THIRD TABLE</text>
    <text x="1510" y="112" font-size="18" text-anchor="end" fill="#506563" font-family="Arial, Helvetica, sans-serif" letter-spacing="3">SYNTHETIC EXERCISE</text>
    <text x="90" y="222" font-size="68">What would this report reveal?</text>
    <text x="90" y="278" font-size="23" fill="#506563" font-family="Arial, Helvetica, sans-serif">Exact disclosure analysis against public evidence — private draft stays in the worksheet</text>
  </g>
  <g filter="url(#shadow)">
    <rect x="90" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="#D6DFD8" stroke-width="2"/>
    <rect x="423" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="#D6DFD8" stroke-width="2"/>
    <rect x="756" y="340" width="331" height="390" rx="18" fill="#FFFFFF" stroke="#D6DFD8" stroke-width="2"/>
    <rect x="1089" y="340" width="421" height="390" rx="18" fill="#FFFFFF" stroke="#D6DFD8" stroke-width="2"/>
  </g>
  <g font-family="Georgia, 'Times New Roman', serif" font-size="150" text-anchor="middle" fill="#172F30">
    <text x="255" y="510">18</text>
    <text x="588" y="510" fill="#A13E27">1</text>
    <text x="921" y="510" fill="#06665B">7</text>
    <text x="1299" y="510" fill="#A13E27">3</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-size="20" fill="#172F30" text-anchor="middle">
    <text x="255" y="572" font-weight="bold">Before publication</text>
    <text x="588" y="572" font-weight="bold">Exact total</text>
    <text x="921" y="572" font-weight="bold">Threshold alternative</text>
    <text x="1299" y="572" font-weight="bold">After archive discovery</text>
  </g>
  <g font-family="Arial, Helvetica, sans-serif" font-size="17" fill="#506563" text-anchor="middle">
    <text x="255" y="608">possible Grade 7 counts</text>
    <text x="588" y="608">one exact value</text>
    <text x="921" y="608">possibilities retained</text>
    <text x="1299" y="608">earlier decision withdrawn</text>
  </g>
  <g>
    <rect x="140" y="648" width="230" height="10" rx="5" fill="#DFF3E7"/>
    <rect x="140" y="648" width="230" height="10" rx="5" fill="#06665B"/>
    <rect x="473" y="648" width="230" height="10" rx="5" fill="#DFF3E7"/>
    <rect x="473" y="648" width="13" height="10" rx="5" fill="#A13E27"/>
    <rect x="806" y="648" width="230" height="10" rx="5" fill="#DFF3E7"/>
    <rect x="806" y="648" width="90" height="10" rx="5" fill="#06665B"/>
    <rect x="1139" y="648" width="320" height="10" rx="5" fill="#DFF3E7"/>
    <rect x="1139" y="648" width="38" height="10" rx="5" fill="#A13E27"/>
  </g>
  <line x1="90" y1="786" x2="1510" y2="786" stroke="#D6DFD8" stroke-width="2"/>
  <g font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#506563">
    <text x="90" y="832">Independent public evidence · consent before contact · private calculation · exact integer solver</text>
    <text x="1510" y="832" text-anchor="end" fill="#A13E27">A scoped review cannot certify anonymity.</text>
  </g>
</svg>
'''
    with open(os.path.join(OUT, "thumbnail.svg"), "w", encoding="utf-8") as fh:
        fh.write(svg)
    print("drawn: thumbnail.svg (1600x900, 16:9)")


def main() -> int:
    view_request_flow()
    view_privacy_boundary()
    view_revision_state()
    view_thumbnail()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
