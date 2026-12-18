"""从展厅原始网格生成首屏交互用的低面数模型，保留部件编号与坐标。"""
import base64
import gzip
import json
from pathlib import Path

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

ASSETS = Path(__file__).resolve().parent / "assets"


def source(name):
    js = (ASSETS / name).read_text("utf8")
    return json.loads(js.split("window.", 1)[1].split("=", 1)[1].strip().rstrip(";"))


def simplify(points, faces, budget):
    if len(faces) <= budget:
        return points, faces
    # 合并电路板上密集的焊盘和丝印，剔除重合或退化的三角形。
    if len(faces) > 10 * budget:
        step = 0.38 if np.ptp(points, axis=0).max() < 26 else 0.7
        _, first, remap = np.unique(np.rint(points / step), axis=0, return_index=True, return_inverse=True)
        merged = remap.ravel()[faces]
        ordered = np.sort(merged, axis=1)
        good = np.flatnonzero((np.diff(ordered, axis=1) != 0).all(axis=1))
        if len(good):
            keep = good[np.unique(ordered[good], axis=0, return_index=True)[1]]
            points, faces = points[first], merged[keep]
    if len(faces) <= budget:
        return points, faces
    vertices, triangles = fast_simplification.simplify(
        points.astype(np.float64), faces.astype(np.int32), target_count=budget
    )
    if not len(triangles):
        return points, faces
    return vertices, triangles


def compact(entry):
    name, count, data, *unit = entry
    budget = {"4.1": 9500, "4.3": 16500, "9.2": 1450, "1": 1300, "2": 2000,
              "3": 1400, "esp32-c3-supermini": 1600}.get(name, 480)
    if count <= 3 * budget:
        return entry
    raw = np.frombuffer(gzip.decompress(base64.b64decode(data)), np.uint8).reshape(-1, 12)
    xyz = raw[:, :6].copy().view("<i2").astype(float)
    points, inverse = np.unique(xyz, axis=0, return_inverse=True)
    points, faces = simplify(points / (unit or [25])[0], inverse.reshape(-1, 3), budget)
    corners = np.rint(points[faces] * (unit or [25])[0]).clip(-32768, 32767)
    # 用原网格最接近的三角面还原颜色，保留壳体和电路板的边界。
    centers = xyz.reshape(-1, 3, 3).mean(axis=1)
    nearest = cKDTree(centers).query(corners.mean(axis=1))[1]
    result = np.empty((len(faces), 3, 12), dtype=np.uint8)
    result[:, :, :6] = corners.astype("<i2").view(np.uint8)
    normal = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), 1)
    result[:, :, 6:9] = np.rint(normal[:, None] * 127).astype(np.int8)
    if name in {"4.1", "4.3", "9.2", "8.2"}:
        # 在平滑曲面尽可能沿用原始法线，棱边保留新面法线。
        original = raw[:, 6:9].copy().view(np.int8).astype(float) / 127
        tree = cKDTree(np.column_stack([xyz, original * 90]))
        query = np.column_stack([corners.reshape(-1, 3), np.repeat(normal * 90, 3, axis=0)])
        distance, ids = tree.query(query)
        smooth = distance < 45
        result.reshape(-1, 12)[smooth, 6:9] = raw[ids[smooth], 6:9]
    result[:, :, 9:] = raw[nearest * 3, None, 9:]
    payload = gzip.compress(result.tobytes(), compresslevel=9, mtime=0)
    return [name, len(result) * 3, base64.b64encode(payload).decode(), *unit]


def board_part(part):
    points = np.array(part["positions"]).reshape(-1, 3)
    faces = np.array(part["indices"]).reshape(-1, 3)
    points, faces = simplify(points, faces, min(1200, max(100, len(faces) // 12)))
    return dict(name=part["name"], positions=points.round(3).ravel().tolist(),
                indices=faces.ravel().tolist())


if __name__ == "__main__":
    model = dict(cane=[compact(e) for e in source("cane-v2-mesh.js")],
                 controller=compact(source("esp32-c3-supermini.js")),
                 board=dict(parts=[board_part(p) for p in source("orange-pi5-model.js")["parts"]]))
    text = json.dumps(model, separators=(",", ":"), allow_nan=False)
    (ASSETS / "assembly-lite.js").write_text(
        "/* 由 build_lite.py 从原装配网格生成，素材来源及许可见项目说明。 */\n"
        "window.CANE_LITE=" + text + ";\n", encoding="utf8"
    )
    print("压缩后字节数", len(gzip.compress(text.encode())))
