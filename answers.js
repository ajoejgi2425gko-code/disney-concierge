(() => {
  const host = document.getElementById("answerTools");
  const config = {
    kind: "disney",
    title: "当日の行動表",
    fields: ["時刻", "行動", "区分", "場所・確認事項"],
    example: "10:00 | 入園後に確認 | DPA | 公式アプリ",
    hint: "待ち時間や販売状況はリアルタイム情報ではありません。公式アプリで確認してください。",
    tasks: ["チケットと入園日", "公式アプリと同行者", "DPA・食事・ショーの時刻", "休憩場所"],
    options: { 2: ["DPA", "食事", "ショー", "休憩", "移動"] },
    url: "https://www.tokyodisneyresort.jp/",
  };
  const { title, fields, example, hint, tasks = [], kind } = config;
  const [action, benefit, demo] = {
    hotel: [
      "宿泊前後の予定をまとめる",
      "荷物を預ける時間や移動の予定を、滞在前・滞在中・出発後に分けて確認できます。",
      "チェックイン前 11:00 荷物を預ける\n滞在中 18:00 夕食",
    ],
    disney: [
      "回る順番を決める",
      "AIの提案から時刻と行き先を抜き出し、食事や休憩を含む予定を作れます。",
      "10:00 アトラクションへ移動\n12:00 昼食\n14:30 休憩",
    ],
    usj: [
      "指定時刻と休憩を整理する",
      "パスの指定時刻と休憩を並べて、当日の動きを確認できます。",
      "10:00 エリア入場\n12:00 食事\n14:00 休憩",
    ],
    kyouzai: [
      "候補の教材と予算を比べる",
      "教材名と価格を並べ、分かっている金額だけを合計します。",
      "基礎テキスト 1,800円\n演習問題集 1200円",
    ],
    shikaku: [
      "勉強の予定と実績を比べる",
      "日ごと、または週ごとに勉強時間を記録して、予定と実績の差を確認できます。",
      "月曜 英単語 30分\n火曜 長文読解 45分",
    ],
    ryouri: [
      "献立から買い物リストを作る",
      "献立を並べ、家にある食材と買う食材を分けられます。買うものを入力するとリストにまとまります。",
      "月曜 野菜スープ\n火曜 鮭の塩焼き",
    ],
    camera: [
      "撮影現場で見る設定をまとめる",
      "AIの提案を場面ごとに整理して、絞りやシャッター速度を見返せます。",
      "運動会 走る子を追う F4 1/1000秒 ISO400",
    ],
    parenting: [
      "試したいことをメモする",
      "AIの提案のうち、家庭で試したいことを選んで書き留められます。自動保存はしません。",
      "朝の支度を前夜に一緒に準備する",
    ],
  }[kind];
  const result = document.querySelector("#result-area, #result, #output");
  const root = host.attachShadow({ mode: "open" });
  const launcher = document.createElement("div");
  launcher.id = "afterAdvice";
  launcher.style.cssText = "margin:1.25rem 0;text-align:left;line-height:1.65";
  const intro = document.createElement("p");
  intro.textContent = "AIの回答をまるごと貼り付けて整理（任意）";
  intro.style.cssText = "font-weight:600;margin:0 0 6px";
  launcher.append(intro);
  result.append(launcher);
  document.body.append(host);
  root.innerHTML = `<style>
 :host{font:16px/1.65 system-ui;color:#223c40}
 *{box-sizing:border-box} [hidden]{display:none!important}
 dialog{color:#223c40;background:white;border:0;border-radius:18px;padding:0;max-width:94vw;width:700px;max-height:90vh;max-height:90dvh;overscroll-behavior:contain;box-shadow:0 12px 44px #14292c40}
 dialog::backdrop{background:#16252999}
 .top{position:sticky;top:0;background:white;z-index:1;border-bottom:1px solid #dce4e5;display:flex;align-items:center;justify-content:space-between;padding:10px 16px;gap:10px}
 h2{font-size:19px;line-height:1.4;margin:0}h3{font-size:17px;margin:16px 0 4px}
 .body{padding:0 16px 18px}p{margin:10px 0}#hint,#privacy,small{font-size:14px;color:#486064}
 button,input,textarea,select{font:inherit;border:1px solid #799192;border-radius:10px;background:white;color:inherit;min-height:44px;padding:8px 12px;max-width:100%}
 textarea,input:not([type=checkbox]),select{width:100%}textarea{display:block;resize:vertical;margin-top:6px}
 button,summary{cursor:pointer;font-weight:600}button.primary{background:#225859;color:white}
 #close{flex:none}label{display:block;font-size:15px;font-weight:600;min-width:0}
 input[type=checkbox]{width:21px;min-height:21px;vertical-align:middle;margin-right:8px}
 .bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
 article{background:#f3f7f6;border-radius:12px;padding:12px;margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:10px}
 article header{display:flex;align-items:center;justify-content:space-between;grid-column:1/-1}
 output{display:block;font-weight:bold;white-space:pre-line;overflow-wrap:anywhere}#paper{display:none}
 #preview{padding:14px;background:#f2f7f6;border-radius:10px}#preview p{overflow-wrap:anywhere;border-bottom:1px solid #ccdada;padding-bottom:8px}
 :focus-visible{outline:3px solid #ba5c00;outline-offset:2px}
 </style><dialog aria-labelledby="toolTitle"><div class="top"><h2 id="toolTitle"></h2><button id="close" type="button">閉じる</button></div>
 <div class="body"><p id="benefit"></p><p id="hint"></p>
 <div id="entry">
 <p>① AIで回答をコピー　② ここに全文を貼り付ける　③ 内容を確認して追加</p><button type="button" class="primary" id="paste" hidden>コピーした回答を貼り付ける</button><label>手動で貼り付ける場合は、下の欄を長押し（PCは Ctrl+V / ⌘V）<textarea rows="4"></textarea></label>
 <small>この端末で読み取ります。説明や注意事項は元の回答で確認してください。</small>
 <div class="bar"><button id="parse">読み取り結果を確認</button><button id="sample">例で試す</button></div>
 <div class="bar"><button id="blank">自分で1件入力</button><span id="load"></span></div></div>
 <div id="preview" hidden><h3 tabindex="-1" id="reviewTitle">追加する内容を確認</h3><label id="tableChoice" hidden>複数の表が見つかりました。使う表を選んでください。<select id="tableIndex"></select></label><p id="reason" role="status"></p><p>空欄や読み違いは追加後に直せます。</p><button type="button" id="toggleAll"></button><div id="pending"></div>
 <div class="bar"><button class="primary" id="accept"></button><button id="revise">貼り付けに戻る</button></div></div>
 <details id="repair" hidden><summary>うまく読み取れないとき</summary>
 <p>下の依頼文を、回答をもらったAIの同じ会話に送ってください。返ってきた表をもう一度貼り付けます。</p>
 <button id="copyRepair" type="button">表に直す依頼文をコピー</button>
 <textarea readonly rows="5" aria-label="表に直す依頼文" id="repairText" hidden></textarea>
 <p id="repairNotice" role="status"></p></details>
 <output role="status" id="message"></output>
 <div id="editor" hidden><h3>内容を確認・編集</h3><output id="totals"></output>
 <div id="rows"></div><div id="checks"></div><div class="bar"><button id="more">もう1件入力</button><button id="pasteMore">回答を追加</button></div>
 <div class="bar" id="actions"></div></div>
 <p id="privacy"></p></div></dialog><div id="paper"></div>`;
  const $ = (s) => root.getElementById(s),
    raw = root.querySelector("textarea"),
    say = (s) => ($("message").textContent = s);
  const dialog = root.querySelector("dialog");
  $("toolTitle").textContent = action;
  $("benefit").textContent = benefit;
  $("hint").textContent = hint;
  raw.placeholder = "ここに回答を貼り付けると、追加する候補が表示されます";
  const open = () => {
    if (kind === "usj")
      $("hint").textContent =
        hint +
        (document.getElementById("height").value
          ? " 入力した身長：" + document.getElementById("height").value
          : "");
    totals();
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  const trigger = button(launcher, action + "　›", open);
  trigger.style.cssText =
    "border:1px solid currentColor;border-radius:12px;background:white;color:#235258;min-height:46px;padding:10px 14px;max-width:100%;font:inherit;font-weight:600;cursor:pointer";
  $("close").onclick = () => dialog.close();
  const help = document.querySelector("dialog#helpDialog,dialog#help");
  if (kind !== "parenting" && help) {
    const restore = button(help, "保存した「" + title + "」を開く", () => {
      help.close();
      open();
      $("load").querySelector("button").click();
    });
    const closeForm = help.querySelector("form");
    if (closeForm) closeForm.before(restore);
  }
  $("privacy").textContent =
    kind === "parenting"
      ? "このメモは自動保存されません。ページを閉じると消えます。"
      : "ページを閉じると内容が消えます。残すときは、編集後に「ファイルに保存」を押してください。";
  let rows = [],
    checks = tasks.map(() => false);
  function display() {
    const text = rows
      .map(
        (row, i) =>
          "【" +
          (i + 1) +
          "】\n" +
          row.map((x, j) => fields[j] + "　" + (x || "未確認")).join("\n"),
      )
      .join("\n\n");
    return [
      title,
      hint,
      $("totals").textContent,
      text,
      ...tasks.map((x, i) => (checks[i] ? "☑ " : "□ ") + x),
    ].join("\n");
  }
  function amount(v) {
    const n = v
      .normalize("NFKC")
      .trim()
      .replace(/^[¥￥]|円$/g, "");
    return /^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})$/.test(n) ? Number(n.replaceAll(",", "")) : null;
  }
  function totals() {
    let text = rows.length + "件";
    if (kind === "kyouzai") {
      const prices = rows.map((r) => amount(r[1]));
      text +=
        "　入力した価格の合計 " +
        prices.reduce((n, x) => n + (x ?? 0), 0).toLocaleString("ja-JP") +
        "円　価格未確認 " +
        prices.filter((x) => x === null).length +
        "件";
    } else if (kind === "shikaku") {
      const minutes = (i) => rows.reduce((n, r) => n + (amount(r[i]) ?? 0), 0),
        plan = minutes(2),
        actual = minutes(3);
      text +=
        "　予定 " +
        plan +
        "分 ／ 実績 " +
        actual +
        "分　時間達成率 " +
        (plan ? Math.round((actual / plan) * 100) + "%" : "未計算");
      const date = document.getElementById("date")?.value;
      if (date) {
        const t = new Date(),
          days =
            (Date.parse(date) - Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000;
        if (Number.isFinite(days)) text += "　試験日まで " + days + "日";
      }
      if (rows.some((r) => [2, 3].some((i) => r[i] && amount(r[i]) === null)))
        text += "（分は半角か全角の整数で入力。不明値を除外）";
    } else if (kind === "ryouri") {
      text +=
        "\n買い物リスト　" +
        rows
          .filter((r) => r[4] !== "購入済")
          .map((r) => r[3])
          .filter(Boolean)
          .join("、");
    }
    $("totals").textContent = text;
  }
  function button(parent, label, fn) {
    const b = document.createElement("button");
    b.textContent = label;
    b.type = "button";
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function render() {
    if (!rows.length && !checks.some(Boolean)) $("entry").hidden = false;
    $("rows").replaceChildren();
    $("checks").replaceChildren();
    rows.forEach((row, i) => {
      const card = document.createElement("article"),
        head = document.createElement("header");
      card.append(head);
      head.textContent = i + 1 + "件目";
      button(head, "削除", () => {
        if (confirm("この1件を削除しますか？")) {
          rows.splice(i, 1);
          render();
          say("1件削除しました。");
        }
      });
      fields.forEach((name, j) => {
        const label = document.createElement("label");
        label.textContent = name;
        const options = config.options?.[j],
          input = document.createElement(options ? "select" : "input");
        if (options)
          for (const x of new Set(["", ...options, row[j]]))
            input.add(new Option(x || "未確認", x));
        input.value = row[j];
        input.placeholder = "未確認";
        input.oninput = () => {
          row[j] = input.value;
          totals();
          say("編集中です。");
        };
        label.append(input);
        card.append(label);
        if (kind === "kyouzai" && j === 6) {
          const a = document.createElement("a");
          a.textContent = "記入した出版社サイトを確認 ↗";
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          const refresh = () => {
            a.hidden = true;
            try {
              const u = new URL(input.value.trim());
              if (u.protocol === "https:" && !u.username && !u.password) {
                a.href = u.href;
                a.textContent = u.hostname + " を開く ↗";
                a.hidden = false;
              }
            } catch {}
          };
          input.addEventListener("input", refresh);
          refresh();
          label.after(a);
        }
      });
      $("rows").append(card);
    });
    if (tasks.length) $("checks").textContent = "確認リスト";
    tasks.forEach((task, i) => {
      const label = document.createElement("label"),
        box = document.createElement("input");
      box.type = "checkbox";
      box.checked = checks[i];
      box.onchange = () => (checks[i] = box.checked);
      label.append(box, task);
      $("checks").append(label);
    });
    totals();
  }
  function append(batch) {
    if (rows.length + batch.length > 150) return say("一度に編集できるのは合計150件までです。");
    rows.push(...batch);
    render();
    say(batch.length + "件を追加しました。内容を確認してください。");
  }
  function lineRow(line) {
    const row = fields.map(() => "");
    const parts = line
      .trim()
      .replace(/^[|｜]|[|｜]$/g, "")
      .split(/[|\t｜]/)
      .map((x) => x.trim());
    if (parts.length > 1) {
      if (parts.length > fields.length)
        parts.splice(fields.length - 1, Infinity, parts.slice(fields.length - 1).join(" / "));
      return row.map((_, i) => parts[i] || "");
    }
    let body = line.trim().replace(/^[-*•・]\s*/, "");
    function take(i, pattern) {
      const found = body.match(pattern);
      if (!found) return;
      row[i] = found[1];
      body = body.replace(found[0], " ").trim();
    }
    if (kind === "hotel") take(0, /(チェックイン前|滞在中|チェックアウト後)/);
    if (["hotel", "usj", "disney"].includes(kind))
      take(kind === "hotel" ? 2 : 0, /(\d{1,2}[:：]\d{2}(?:\s*[〜~–-]\s*\d{1,2}[:：]\d{2})?)/);
    if (["usj", "disney"].includes(kind))
      row[2] =
        config.options[2].find((v) => body.includes(v)) ||
        (/昼食|夕食|ランチ/.test(body) ? "食事" : "");
    if (kind === "kyouzai") {
      take(1, /([0-9０-９][0-9０-９,，]*)\s*円(?!〜|～|から)/);
      if (/[〜～~]|円.+円|約\s*\d|前後|程度/.test(line)) {
        row[1] = "";
        body = line;
      }
      row[0] = body || line;
      return row;
    }
    if (kind === "shikaku" || kind === "ryouri")
      take(
        0,
        /^(\d{1,2}月\d{1,2}日|第\d+週|[月火水木金土日]曜(?:日)?(?:・[朝昼夕]食)?)(?:\s*[:：])?/,
      );
    if (kind === "shikaku") {
      const t = body.match(/(\d+)時間\s*(?:(\d+)分)?$/);
      if (t) {
        row[2] = String(+t[1] * 60 + Number(t[2] || 0));
        body = body.slice(0, t.index).trim();
      } else take(2, /(\d+)\s*分\s*$/);
    }
    if (kind === "camera") {
      take(2, /(F\d+(?:\.\d+)?)/i);
      take(3, /(\d+\/\d+秒?)/);
      take(4, /(ISO\s*\d+)/i);
      take(0, /^(運動会|発表会|旅行|夜景|風景|人物)/);
    }
    row[1] = body || line;
    return row;
  }
  let batch = [];
  $("copyRepair").onclick = async () => {
    const request = [
      "先ほどの回答のうち「" + title + "」に必要な項目だけを、次の形式の表に整理してください。内容を新たに作らず、分からない箇所は未確認としてください。個人情報は含めず、安全上の注意は表の外に残してください。",
      "【" + title + "ここから】",
      "| " + fields.join(" | ") + " |",
      "|" + fields.map(() => "---").join("|") + "|",
      "【" + title + "ここまで】",
      "見出しの下に1件1行で入れてください。セル内に縦棒と改行は使わないでください。"
    ].join("\n");
    try {
      await navigator.clipboard.writeText(request);
      $("repairNotice").textContent = "コピーしました。同じAIの会話に貼り付けて送信してください。";
    } catch {
      $("repairText").hidden = false;
      $("repairText").value = request;
      $("repairText").select();
      $("repairNotice").textContent = "上の依頼文を手動でコピーしてください。";
    }
  };
  function enter() {
    $("entry").hidden = false;
    $("preview").hidden = true;
    raw.focus();
    raw.scrollIntoView({ block: "center" });
  }
  function showRows() {
    $("repair").hidden = true;
    $("repair").open = false;
    $("entry").hidden = true;
    $("preview").hidden = true;
    $("editor").hidden = false;
    $("editor").scrollIntoView({ block: "start" });
  }
  $("blank").onclick = $("more").onclick = () => {
    if (rows.length >= 150) return say("編集できるのは150件までです。");
    append([fields.map(() => "")]);
    showRows();
    $("rows").lastChild.querySelector("input,select").focus();
  };
  $("pasteMore").onclick = $("revise").onclick = enter;
  $("sample").onclick = () => {
    if (raw.value && !confirm("貼り付け欄だけを記入例に置き換えますか？")) return;
    raw.value =
      "ご相談に合わせた提案です。\n" +
      (kind === "parenting" ? "・" : "") +
      demo +
      "\n※ 詳細をご確認ください。";
    $("parse").click();
  };
  // Prefer the answer's dedicated summary. Never add anything until confirmed.
  const aliases = {
    "日付・週": ["日付", "曜日", "日程", "週", "期間"],
    学習内容: ["内容", "課題", "勉強内容"],
    "予定（分）": ["予定", "予定時間", "目標時間", "学習時間", "時間"],
    "実績（分）": ["実績", "実績時間"],
    時刻: ["時間", "開始時刻", "時間帯"],
    指定時刻: ["時刻", "時間", "開始時刻"],
    "場所・確認事項": ["場所", "確認事項", "備考"],
    行動: ["内容", "予定", "行動内容", "活動", "アトラクション"],
    教材名: ["書名", "名称", "教材", "タイトル"],
    "価格（円）": ["価格", "金額", "値段", "定価"],
    "曜日・食事": ["曜日", "日付", "日程"],
    献立: ["メニュー", "料理名"],
    買うもの: ["買い物", "購入品", "買う物"],
    場面: ["シーン", "撮影場面", "状況"],
    "設定・撮り方": ["撮り方", "設定", "撮影方法"],
    絞り: ["F値"],
    試すこと: ["対応策", "行動", "対策", "提案"],
    振り返る日: ["振り返り日"],
    "予約・移動メモ": ["メモ", "備考"],
    "版・出版社公式URL": ["版", "出版社", "URL", "出版社公式URL"],
  };
  function extract(text) {
    const clean = (x) =>
      x
        .trim()
        .replace(/\*\*|__|`/g, "")
        .trim();
    const label = (x) =>
      clean(x)
        .normalize("NFKC")
        .replace(/\([^)]*\)|\s+/g, "")
        .toLowerCase();
    const start = "【" + title + "ここから】",
      end = "【" + title + "ここまで】";
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    const marker = lines.findIndex((x) => clean(x).includes(start));
    const explicit = marker >= 0;
    let skipped = 0;
    const groups = [];
    let tables = [];
    const guesses = [],
      uncertain = [],
      seen = new Set();
    let order = null,
      tableWidth = 0,
      headings = false;
    for (const rawLine of lines.slice(marker + 1)) {
      const line = clean(rawLine).replace(/^[-•・*]\s+/, "");
      if (explicit && line.includes(end)) break;
      if (!line || /^[|｜\s:─-]+$/.test(line) || /^#{1,6}\s/.test(line)) continue;
      // Browser copies of rendered tables use tabs, including empty edge cells.
      const cells = rawLine.includes("\t") && !line.startsWith("|")
        ? rawLine.split("\t").map(clean)
        : line.replace(/^[|｜]|[|｜]$/g, "").split(/(?<!\\)[|｜]/).map(x => clean(x).replace(/\\\|/g, "|"));
      if (cells.length > 1) {
        const map = fields.map((name) => {
          const exact = cells.findIndex((x) => label(x) === label(name));
          return exact >= 0
            ? exact
            : cells.findIndex(
                (x) =>
                  !fields.some((f) => label(f) === label(x)) &&
                  aliases[name]?.some((v) => label(x) === label(v)),
              );
        });
        if (map.filter((i) => i >= 0).length >= 2) {
          tables = [];
          groups.push({rows: tables, score: map.filter(i => i >= 0).length});
          seen.clear();
          order = map;
          tableWidth = cells.length;
          headings = true;
          continue;
        }
        if (/^(合計|小計|総計|総額|注意|備考|参考|注記)/.test(cells[0])) continue;
        if (order && cells.length !== tableWidth) {
          skipped++;
          continue;
        }
      } else order = null;
      if (
        /^(?:※|注[:：]|注意事項|参考[:：]|合計|小計|総額|以下(?:に|は)|ご希望|こんにちは|もちろん|最後に|補足[:：])/.test(
          line,
        )
      )
        continue;
      const plain = line
        .replace(/[０-９：，]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248))
        .replace(/^\d+[.)、]\s+/, "");
      let row = order ? order.map((i) => (i < 0 ? "" : cells[i])) : cells.length === fields.length ? cells : lineRow(plain);
      if (!row.some(Boolean)) continue;
      if (kind === "shikaku")
        for (const i of [2, 3]) {
          const m = row[i].normalize("NFKC").match(/^(?:(\d+)時間)?\s*(?:(\d+)分)?$/);
          if (m && (m[1] || m[2])) row[i] = String(Number(m[1] || 0) * 60 + Number(m[2] || 0));
        }
      const key = JSON.stringify(row);
      if (seen.has(key)) continue;
      seen.add(key);
      const hasTitle = row[kind === "kyouzai" ? 0 : 1];
      const clear =
        kind === "kyouzai"
          ? row[1] && !/[〜～~]|円.+円|約\s*\d|前後|程度/.test(line)
          : kind === "camera"
            ? row.slice(2, 5).some(Boolean)
            : kind === "parenting"
              ? /^[・•*\-]|\d+[.)、]|^【/.test(rawLine.trim())
              : kind === "hotel"
                ? row[2] || row[0]
                : row[0];
      if (cells.length > 1 && (order || (explicit && !headings)) && hasTitle) tables.push(row);
      else if (hasTitle && (clear || cells.length > 1)) guesses.push(row);
      else uncertain.push(line);
    }
    const choices = groups.filter(g => g.rows.length);
    const best = choices.reduce((index, g, i) => g.score >= choices[index].score ? i : index, 0);
    const rowsFound = choices[best]?.rows || (tables.length ? tables : guesses);
    return { rowsFound, explicit, headings, uncertain, skipped, choices, best };
  }
  $("toggleAll").onclick = () => {
    const boxes = [...$("pending").querySelectorAll("input")];
    const clear = boxes.some(x => x.checked);
    for (const box of boxes) box.checked = !clear && !box.hasAttribute("data-duplicate");
    updateChoice();
  };
  function updateChoice() {
    const count = $("pending").querySelectorAll("input:checked").length;
    $("toggleAll").hidden = batch.length < 2 || !count && !$("pending").querySelector("input:not([data-duplicate])");
    $("toggleAll").textContent = count ? "すべてのチェックを外す" : "未追加の候補をすべて選ぶ";
    $("accept").disabled = !count;
    $("accept").textContent = count ? count + "件を追加して編集" : "追加する項目を選んでください";
  }
  $("parse").onclick = () => {
    const content = raw.value.replace(/^ +| +$/g, "");
    if (!content.trim()) return say("AIの回答を貼り付けるか「例で試す」を選んでください。");
    if (content.length > 250000)
      return say("一度に読み取れるのは25万文字までです。回答を分けてください。");
    $("repair").hidden = false;
    $("repair").open = false;
    $("repairNotice").textContent = "";
    $("repairText").hidden = true;
    const result = extract(content);
    const {choices, best} = result;
    const menu = $("tableIndex");
    $("tableChoice").hidden = choices.length < 2;
    menu.replaceChildren();
    if (choices.length > 1) {
      choices.forEach(({rows}, i) => {
        const example = rows[0][kind === "kyouzai" ? 0 : 1];
        menu.add(new Option("表" + (i + 1) + "（" + rows.length + "件）" + example.slice(0, 20), i));
      });
      menu.value = String(best);
    }
    menu.onchange = () => {
      previewResult(result, choices[menu.selectedIndex].rows);
      menu.focus({preventScroll:true});
    };
    previewResult(result, result.rowsFound);
  };
  function previewResult(result, rowsFound) {
    const {explicit, headings, uncertain, skipped} = result;
    if (!rowsFound.length && skipped) {
      $("repair").open = true;
      return say("表の列数が合いません。依頼文を使って、同じAIに表を作り直してもらえます。");
    }
    batch = rowsFound;
    const fallback = !batch.length;
    const reviewOnly = fallback || (!explicit && !headings && raw.value.split("\n").length > 12);
    if (reviewOnly) $("repair").open = true;
    if (fallback)
      batch = uncertain.slice(0, 150).map((x) => {
        const r = fields.map(() => "");
        r[kind === "kyouzai" ? 0 : 1] = x;
        return r;
      });
    if (!batch.length) return say("候補が見つかりません。「自分で1件入力」から追加できます。");
    if (batch.length > 150) {
      $("pending").replaceChildren();
      batch = [];
      updateChoice();
      enter();
      return say("候補が150件を超えました。回答を分けてください。");
    }
    $("pending").replaceChildren();
    const used = new Set(rows.map((r) => JSON.stringify(r)));
    for (const row of batch) {
      const label = document.createElement("label"),
        check = document.createElement("input");
      check.type = "checkbox";
      const duplicate = used.has(JSON.stringify(row));
      check.toggleAttribute("data-duplicate", duplicate);
      check.checked = !reviewOnly && !duplicate;
      check.onchange = updateChoice;
      label.style.cssText =
        "display:block;padding:12px 0;border-bottom:1px solid #cdd;overflow-wrap:anywhere";
      label.append(
        check,
        (duplicate ? "（追加済み）" : "") +
          row
            .map((x, i) => (x ? fields[i] + "　" + x : ""))
            .filter(Boolean)
            .join(" ／ "),
      );
      $("pending").append(label);
    }
    $("reason").textContent = reviewOnly
      ? "表が見つかりませんでした。必要な行だけ選ぶか、下の「うまく読み取れないとき」をお試しください。"
      : (explicit ? "回答末尾の一覧" : headings ? "回答の表" : "回答の文章") +
        "から" +
        batch.length +
        "件を読み取りました。不要な項目はチェックを外してください。";
    $("entry").hidden = true;
    if (fallback && uncertain.length > 150) $("reason").textContent += " 先頭の150行だけ表示しています。";
    if (skipped) $("reason").textContent += " 列数が違う行を" + skipped + "件除外しました。元の回答と見比べてください。";
    $("preview").hidden = false;
    $("reviewTitle").focus({preventScroll:true});
    updateChoice();
    say("");
    dialog.scrollTop = 0;
  };
  $("accept").onclick = () => {
    if (!batch.length) return;
    const picked = batch.filter((_, i) => $("pending").children[i].querySelector("input").checked);
    if (!picked.length) return;
    if (rows.length + picked.length > 150) {
      $("reason").textContent =
        "あと" + (150 - rows.length) + "件まで追加できます。選択を減らしてください。";
      return;
    }
    const index = rows.length;
    append(picked);
    raw.value = "";
    $("tableIndex").replaceChildren();
    $("tableIndex").onchange = null;
    batch = [];
    $("pending").replaceChildren();
    showRows();
    $("rows").children[index]?.querySelector("input,select").focus();
  };
  raw.addEventListener("input", (event) => {
    if (event.inputType === "insertFromPaste" && raw.value.trim()) $("parse").click();
  });
  if (navigator.clipboard?.readText) {
    $("paste").hidden = false;
    $("paste").onclick = async () => {
      const original = raw.value;
      if (original && !confirm("貼り付け欄をコピーした回答に置き換えますか？")) return;
      try {
        const text = await navigator.clipboard.readText();
        if (!dialog.open || raw.value !== original || $("entry").hidden) return;
        if (!text.trim()) throw Error();
        raw.value = text;
        $("parse").click();
      } catch {
        say("自動で貼り付けられませんでした。下の欄に長押しまたはCtrl+Vで貼り付けてください。");
        raw.focus();
      }
    };
  }
  const actions = $("actions");
  if (kind !== "parenting") {
    button(actions, "ファイルに保存", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ kind, version: 1, rows, checks })], {
          type: "application/json",
        }),
      );
      a.download = kind + "-plan.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      say("ダウンロード先を確認してください。");
    });
    const file = document.createElement("input");
    file.type = "file";
    file.accept = ".json";
    file.hidden = true;
    actions.append(file);
    button($("load"), "保存ファイルを開く", () => file.click());
    button(actions, "別の保存ファイルを開く", () => file.click());
    file.onchange = async () => {
      const f = file.files[0];
      file.value = "";
      if (!f) return;
      try {
        if (f.size > 5000000) throw Error();
        const before = JSON.stringify([rows, checks, raw.value]);
        const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await f.arrayBuffer()));
        if (!dialog.open || before !== JSON.stringify([rows, checks, raw.value]))
          return say("読み込み中に内容が変わったため、復元を中止しました。編集内容を確認してください。");
        if (
          data.kind !== kind ||
          data.version !== 1 ||
          !Array.isArray(data.rows) ||
          data.rows.length > 150 ||
          !data.rows.every(
            (r) =>
              Array.isArray(r) &&
              r.length === fields.length &&
              r.every((v) => typeof v === "string"),
          ) ||
          !Array.isArray(data.checks) ||
          data.checks.length !== tasks.length ||
          !data.checks.every((v) => typeof v === "boolean")
        )
          throw Error();
        if (!confirm("選択したファイル： " + f.name + "\n\n" + "今開いている内容を保存ファイルの内容に置き換えますか？")) return;
        raw.value = "";
        batch = [];
        $("pending").replaceChildren();
        $("tableIndex").replaceChildren();
        $("tableIndex").onchange = null;
        rows = data.rows;
        checks = data.checks;
        render();
        showRows();
        say("復元しました。");
      } catch {
        say("復元できません。この画面で保存したファイルを選んでください。");
      }
    };
    button(actions, "印刷", () => {
      const paper = $("paper");
      paper.textContent = display();
      const frame = document.createElement("iframe");
      frame.style.cssText = "position:fixed;width:1px;height:1px;bottom:0;left:0;border:0";
      frame.title = "印刷用";
      document.body.append(frame);
      const doc = frame.contentDocument;
      doc.title = title;
      doc.body.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6";
      doc.body.textContent = paper.textContent;
      frame.contentWindow.onafterprint = () => frame.remove();
      frame.contentWindow.print();
    });
    button(actions, "共有・コピー", async () => {
      try {
        if (navigator.share) await navigator.share({ title, text: display() });
        else {
          await navigator.clipboard.writeText(display());
          say("コピーしました。");
        }
      } catch (e) {
        say(
          e.name === "AbortError"
            ? "共有を中止しました。"
            : "共有できません。保存をご利用ください。",
        );
      }
    });
  }
  if (kind === "shikaku") {
    document.getElementById("date")?.addEventListener("change", totals);
    button(actions, "再計画の相談文を作る", () => {
      if (!raw.value || confirm("貼り付け欄を再計画の相談文に置き換えますか？")) {
        raw.value =
          "以下の予定と実績の差を整理し、遅れを補う無理のない日別・週別計画を作成してください。\n" +
          display();
        enter();
        raw.focus();
        raw.select();
      }
    });
  }
  if (config.url) {
    const a = document.createElement("a");
    a.href = config.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "公式サイトで最新情報を確認";
    actions.append(a);
  }
  if (kind === "camera" || kind === "ryouri") {
    const camera = kind === "camera",
      key = kind + "-preferences-v1";
    const ids = camera
      ? ["cameraType", "brand", "model", "lens", "focal", "sensor", "stabilizer", "support"]
      : ["adults", "childCount", "equipment", "extraIngredients", "staples"];
    const target = document.getElementById(camera ? "lens" : "adults");
    const area = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = camera
      ? "この機材を次回も使う"
      : "家族の人数・食材・調理器具を次回も使う";
    area.append(summary);
    target.parentElement.after(area);
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = "選んだ設定だけをこの端末に保存します。共有端末では保存しないでください。";
    area.append(status);
    const selected = () =>
      Array.from(
        document.querySelectorAll("#equipments input:checked,#ingredients input:checked"),
      ).map((el) => el.value);
    function run(fn) {
      try {
        fn();
      } catch {
        status.textContent = "設定を扱えません。保存容量やブラウザの設定を確認してください。";
      }
    }
    button(area, "今の設定を保存", () =>
      run(() => {
        if (localStorage.getItem(key) && !confirm("前に保存した設定を置き換えますか？")) return;
        const values = ids.map((id) => document.getElementById(id).value);
        localStorage.setItem(key, JSON.stringify({ values, selected: selected() }));
        status.textContent = "この端末に保存しました。";
      }),
    );
    button(area, "保存した設定を使う", () =>
      run(() => {
        const data = JSON.parse(localStorage.getItem(key));
        if (!data) {
          status.textContent = "保存した設定はありません。";
          return;
        }
        if (
          !Array.isArray(data.values) ||
          data.values.length !== ids.length ||
          !data.values.every((v) => typeof v === "string") ||
          !Array.isArray(data.selected)
        )
          throw Error();
        if (!confirm("この項目を保存済みの設定に戻しますか？")) return;
        ids.forEach((id, i) => {
          const field = document.getElementById(id);
          field.value = data.values[i];
          field.dispatchEvent(new Event("change", { bubbles: true }));
        });
        for (const el of document.querySelectorAll("#equipments input,#ingredients input")) {
          if (el.checked !== data.selected.includes(el.value)) el.click();
        }
        status.textContent = "設定を読み込みました。内容を確認してください。";
      }),
    );
    button(area, "保存分を削除", () =>
      run(() => {
        if (confirm("この端末に保存した設定だけを削除しますか？")) {
          localStorage.removeItem(key);
          status.textContent = "削除しました。";
        }
      }),
    );
  }
  render();
})();
