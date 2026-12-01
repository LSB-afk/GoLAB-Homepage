"""Notion 공개 사이트 → notion-data.js + img/notion/ 동기화.

사용: python3 scripts/notion_sync.py   (레포 루트에서 실행)
Notion 공개 페이지(notion.site)의 비공식 API를 사용한다. 로그인/키 불필요.
"""
import json, os, subprocess, urllib.parse, urllib.request

SITE = "https://ablaze-booklet-661.notion.site"
SPACE = "b5183a03-75bb-81f8-9bd6-0003c18ec855"
ROOT = "39583a0375bb80999cfccc2bda85c266"
COLL = {  # collection id → 용도
    "members": "68d83a03-75bb-82d8-ab22-87140e3e0793",
    "projects": "ea183a03-75bb-834e-a08c-07620389c4b9",
    "upcoming": "58583a03-75bb-8207-8321-07df5da93cc9",
    "publications": "02f83a03-75bb-830c-8536-87d5e97ec8c2",
    "awards": "41283a03-75bb-8259-b604-07374354fbdb",
    "news": "e7483a03-75bb-832f-9e2b-0753dfc9e906",
    "events": "72083a03-75bb-8274-a499-072b92a1479e",
    "seminars": "39083a03-75bb-82fb-b742-07b3cb4d0c15",
}
IMG_DIR = "img/notion"

# Notion 원본 오탈자 교정 (Notion을 직접 고치면 해당 줄은 지워도 됨)
FIXES = {
    "Jung., H.": "Jung, H.",
    "Kim, J. Kim, W.,": "Kim, J., Kim, W.,",
    "and Kim, H": "and Kim, H.",
    "Environment(APTE 2026)": "Environment (APTE 2026)",
    "Gyenggi": "Gyeonggi",
    "Autonomated Drving": "Automated Driving",
    "최신 통향": "최신 동향",
    "대한교통학회&대한 국토·도시계획학회": "대한교통학회 & 대한국토·도시계획학회",
    "고령운전자교통사고 영향요인비교 분석": "고령운전자 교통사고 영향요인 비교 분석",
    "[연구 발표]": "[연구발표]",
    "+  ": "+ ",
    "라이드헤일링의\n": "라이드헤일링의 ",
    "학부생: 이승보이성재이재형김예원": "학부생: 이승보, 이성재, 이재형, 김예원",
}


def fix(v):
    if isinstance(v, str):
        for a, b in FIXES.items():
            v = v.replace(a, b)
        return v.replace("Kim, H..", "Kim, H.")  # "and Kim, H." 원래 마침표 있던 경우 중복 방지
    if isinstance(v, list):
        return [fix(x) for x in v]
    if isinstance(v, dict):
        return {k: fix(x) for k, x in v.items()}
    return v

blocks, collections, views = {}, {}, {}


def post(ep, body):
    req = urllib.request.Request(f"{SITE}/api/v3/{ep}", json.dumps(body).encode(),
                                 {"content-type": "application/json", "user-agent": "Mozilla/5.0"})
    return json.load(urllib.request.urlopen(req, timeout=60))


def uid(x):
    x = x.replace("-", "")
    return f"{x[:8]}-{x[8:12]}-{x[12:16]}-{x[16:20]}-{x[20:]}"


def merge(rm):
    for key, store in (("block", blocks), ("collection", collections), ("collection_view", views)):
        for i, v in rm.get(key, {}).items():
            val = v.get("value", {})
            store[i] = val.get("value", val)


def load_page(pid):
    cursor, n = {"stack": []}, 0
    while True:
        r = post("loadPageChunk", {"pageId": uid(pid), "limit": 100, "cursor": cursor,
                                   "chunkNumber": n, "verticalColumns": False})
        merge(r["recordMap"])
        cursor = r.get("cursor") or {"stack": []}
        if not cursor.get("stack"):
            return
        n += 1


def fill_missing():
    denied = set()
    while True:
        missing = {c for b in list(blocks.values()) for c in (b.get("content") or [])
                   if c not in blocks} - denied
        if not missing:
            return
        for i in missing:
            try:
                r = post("syncRecordValues", {"requests": [{"pointer": {"table": "block", "id": i, "spaceId": SPACE}, "version": -1}]})
                merge(r["recordMap"])
            except Exception:
                pass
            if i not in blocks:  # syncRecordValues가 막히면 페이지 청크로 재시도
                try:
                    load_page(i)
                except Exception:
                    pass
            if i not in blocks:
                denied.add(i)


def fetch_all():
    load_page(ROOT)
    fill_missing()
    rows = {}
    for b in list(blocks.values()):
        if b.get("type") not in ("collection_view", "collection_view_page"):
            continue
        for vid in b.get("view_ids", []):
            cid = (views.get(vid, {}).get("format", {}).get("collection_pointer") or {}).get("id", b.get("collection_id"))
            r = post("queryCollection", {"collectionView": {"id": vid}, "collection": {"id": cid},
                                         "loader": {"type": "reducer", "reducers": {"collection_group_results": {"type": "results", "limit": 500}},
                                                    "searchQuery": "", "userTimeZone": "Asia/Seoul"}})
            merge(r["recordMap"])
            rows.setdefault(cid, set()).update(r["result"]["reducerResults"]["collection_group_results"]["blockIds"])
    for ids in rows.values():
        for i in ids:
            load_page(i)
    fill_missing()
    return rows


# ---------- 값 해석 ----------
def text(v):
    out = ""
    for seg in v or []:
        t = seg[0]
        if t == "‣" and len(seg) > 1:
            for a in seg[1]:
                if a[0] == "d":
                    d = a[1]
                    t = d.get("start_date", "") + (f"~{d['end_date']}" if d.get("end_date") else "")
        out += t
    return out.strip()


def date_range(v):
    for seg in v or []:
        for a in (seg[1] if len(seg) > 1 else []):
            if a[0] == "d":
                return a[1].get("start_date", ""), a[1].get("end_date", "")
    # 날짜가 글자(예: "2024/03/01")로 들어간 행
    start, _, end = text(v).replace("/", "-").partition("~")
    return start.strip(), end.strip()


def attachments(v):
    return [a[1] for seg in v or [] for a in (seg[1] if len(seg) > 1 else []) if a[0] == "a"]


def props(bid, cid):
    schema = collections[cid]["schema"]
    p = blocks[bid].get("properties", {})
    return {schema[k]["name"]: v for k, v in p.items() if k in schema}


def download(source, block_id):
    """Notion 이미지 → img/notion/<block_id>.<ext>, 웹 경로 반환."""
    if source.startswith("/image/"):
        url = SITE + source
    elif source.startswith("attachment:"):
        url = f"{SITE}/image/{urllib.parse.quote(source, safe='')}?table=block&id={block_id}&spaceId={SPACE}&width=1600&cache=v2"
    elif source.startswith("http"):
        url = f"{SITE}/image/{urllib.parse.quote(source, safe='')}?table=block&id={block_id}&spaceId={SPACE}&width=1600&cache=v2"
    else:
        return None
    os.makedirs(IMG_DIR, exist_ok=True)
    req = urllib.request.Request(url, headers={"user-agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data, ctype = r.read(), r.headers.get("content-type", "")
    ext = {"image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(ctype.split(";")[0], "jpg")
    path = f"{IMG_DIR}/{block_id}.{ext}"
    with open(path, "wb") as f:
        f.write(data)
    # ponytail: macOS sips 의존. 다른 OS면 Pillow로 교체
    if ext == "png" and len(data) > 400_000:  # 큰 PNG(사진/스크린샷)는 JPEG로
        jpg = path[:-3] + "jpg"
        resize = ["-Z", "1600"] if max_side(path) > 1600 else []
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "80", *resize, path, "--out", jpg], capture_output=True)
        os.remove(path)
        return jpg
    if ext in ("jpg", "png") and max_side(path) > 1600:  # 축소만 (sips -Z는 확대도 함)
        subprocess.run(["sips", "-Z", "1600", "-s", "formatOptions", "80", path], capture_output=True)
    return path


def max_side(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path], capture_output=True, text=True).stdout
    return max([int(l.split()[-1]) for l in out.splitlines() if "pixel" in l] or [0])


def page_images(pid, depth=0):
    out = []
    for c in blocks.get(pid, {}).get("content") or []:
        b = blocks.get(c, {})
        if b.get("type") == "image":
            src = (b.get("properties", {}).get("source") or [[""]])[0][0]
            img = download(src, c)
            if img:
                out.append(img)
        elif b.get("type") not in ("page", "collection_view", "collection_view_page") and depth < 3:
            out += page_images(c, depth + 1)
    return out


def page_text(pid):
    return [t for c in blocks.get(pid, {}).get("content") or []
            if blocks.get(c, {}).get("type") == "text" and (t := text(blocks[c].get("properties", {}).get("title")))]


# ---------- DB → 사이트 데이터 ----------
def build(rows):
    ids = lambda key: sorted(rows.get(COLL[key], []))
    D = {}

    D["members"] = []
    for i in ids("members"):
        p = props(i, COLL["members"])
        name = text(p.get("이름"))
        if not name:  # 이름 없는 빈 행은 제외
            continue
        imgs = page_images(i)
        D["members"].append({"name": name, "role": text(p.get("현재 역할")), "contact": text(p.get("연락처")),
                             "history": text(p.get("이력")), "interests": text(p.get("연구 관심 분야")),
                             "photo": imgs[0] if imgs else ""})

    D["publications"] = []
    for i in ids("publications"):
        p = props(i, COLL["publications"])
        title = text(p.get("논문 제목(원어)"))
        if not title:
            continue
        start, end = date_range(p.get("게재/발표일"))
        D["publications"].append({"title": title, "authors": text(p.get("저자")), "venue": text(p.get("게재지명")),
                                  "pages": text(p.get("게재면")), "date": start, "dateEnd": end,
                                  "category": text(p.get("구분")), "doi": text(p.get("DOI")),
                                  "publisher": text(p.get("발행기관"))})
    D["publications"].sort(key=lambda x: x["date"], reverse=True)

    D["projects"] = []
    for i in ids("projects"):
        p = props(i, COLL["projects"])
        start, end = date_range(p.get("연구기간"))
        logos = [download(a, i) for a in attachments(p.get("위탁기관"))]
        D["projects"].append({"title": text(p.get("프로젝트명")), "start": start, "end": end,
                              "role": text(p.get("역할")), "status": text(p.get("상태")),
                              "orgLogo": next((l for l in logos if l), "")})
    for i in ids("upcoming"):
        p = props(i, COLL["upcoming"])
        D["projects"].append({"title": text(p.get("프로젝트명")), "org": text(p.get("위탁기관")),
                              "program": text(p.get("사업명")), "status": "Upcoming"})
    D["projects"].sort(key=lambda x: x.get("start", ""), reverse=True)

    D["awards"] = []
    for i in ids("awards"):
        p = props(i, COLL["awards"])
        start, end = date_range(p.get("날짜"))
        imgs = page_images(i)
        D["awards"].append({"title": text(p.get("이름")), "prize": text(p.get("수상명")), "place": text(p.get("장소")),
                            "date": start, "dateEnd": end, "members": text(p.get("참가자")),
                            "photo": imgs[0] if imgs else "", "body": page_text(i)})
    D["awards"].sort(key=lambda x: x["date"] or "0000", reverse=True)

    D["news"] = []
    for i in ids("news"):
        p = props(i, COLL["news"])
        cover = blocks[i].get("format", {}).get("page_cover", "")
        D["news"].append({"title": text(p.get("이름")), "date": text(p.get("텍스트")),
                          "cover": download(cover, i) if cover else "",
                          "body": page_text(i), "photos": page_images(i)})

    D["events"] = []
    for i in ids("events"):
        p = props(i, COLL["events"])
        start, end = date_range(p.get("날짜") or p.get("생성일"))
        D["events"].append({"title": text(p.get("이름")), "date": start, "dateEnd": end,
                            "place": text(p.get("태그")), "body": page_text(i), "photos": page_images(i)})
    D["events"].sort(key=lambda x: x["date"], reverse=True)

    # 랩 세미나: 날짜·발표자·주제만 공개 (회의록 본문/첨부는 내부 공지가 섞여 있어 제외)
    D["seminars"] = []
    for i in ids("seminars"):
        p = props(i, COLL["seminars"])
        start, _ = date_range(p.get("날짜"))
        D["seminars"].append({"date": start, "presenters": text(p.get("발표자")), "title": text(p.get("내용"))})
    D["seminars"].sort(key=lambda x: x["date"], reverse=True)
    return D


if __name__ == "__main__":
    data = fix(build(fetch_all()))
    with open("notion-data.js", "w", encoding="utf-8") as f:
        f.write("// 자동 생성 파일 — 직접 수정하지 말고 scripts/notion_sync.py 를 다시 실행하세요.\n")
        f.write("window.NOTION = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n")
    for k, v in data.items():
        print(f"{k}: {len(v)}")
