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
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `<style>
 :host{display:block;margin:20px auto;max-width:880px;color:var(--ink,#283e45);font:16px/1.65 system-ui}
 *{box-sizing:border-box}details{background:#fff;color:#273e42;border:1px solid #bbcaca;border-radius:16px;padding:14px}
 summary{cursor:pointer;font-weight:bold;min-height:44px;padding:8px}p{margin:8px 0}
 button,input,textarea,select{font:inherit;border:1px solid #728989;border-radius:9px;background:white;color:inherit;min-height:44px;padding:8px;max-width:100%}
 textarea,input:not([type=checkbox]),select{width:100%}button{cursor:pointer;font-weight:bold}button.primary{background:#225859;color:white}label{display:block;font-size:14px;font-weight:600;min-width:0}
 input[type=checkbox]{width:21px;min-height:21px;vertical-align:middle;margin-right:8px}
 .bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
 article{background:#f3f7f6;border-radius:12px;padding:12px;margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr));gap:10px}
 article header{display:flex;align-items:center;justify-content:space-between;grid-column:1/-1}
 output{display:block;font-weight:bold;white-space:pre-line;overflow-wrap:anywhere}#paper{display:none}
 :focus-visible{outline:3px solid #ba5c00;outline-offset:2px}
 @media print{details{display:none}#paper{display:block;white-space:pre-wrap;overflow-wrap:anywhere}}
 </style><details><summary></summary><p id="hint"></p>
 <label>AI回答やメモを貼り付ける<textarea rows="4"></textarea></label>
 <p id="guide"></p><div class="bar"><button id="sample">記入例を見る</button><button id="parse" class="primary">読み取って追加</button><button id="blank">空欄を追加</button></div>
 <output role="status" id="message"></output><output id="totals"></output>
 <div id="rows"></div><div id="checks"></div><div class="bar" id="actions"></div>
 <p id="privacy"></p></details><div id="paper"></div>`;
  const $ = (s) => root.getElementById(s),
    raw = root.querySelector("textarea"),
    say = (s) => ($("message").textContent = s);
  root.querySelector("summary").textContent = title;
  $("hint").textContent = hint;
  $("guide").textContent =
    "1行1件。区切りは「 | 」またはタブ。列順は " +
    fields.join(" → ") +
    "。読み取り後に各欄を確認してください。";
  raw.placeholder = example;
  $("privacy").textContent =
    kind === "parenting"
      ? "このメモは自動保存されません。ページを閉じると消えます。"
      : "自動保存はありません。残す場合はJSONを保存してください。";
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
        "　確認できた価格の合計 " +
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
  $("sample").onclick = () => {
    if (!raw.value || confirm("貼り付け欄を記入例に置き換えますか？")) raw.value = example;
  };
  $("blank").onclick = () => {
    append([fields.map(() => "")]);
    $("rows").lastChild?.querySelector("input")?.focus();
  };
  $("parse").onclick = () => {
    const batch = [];
    for (const line of raw.value.split(/\r?\n/)) {
      if (!line.trim() || /^[| :\t-]+$/.test(line)) continue;
      const cells = (
        line.includes("\t")
          ? line.split("\t")
          : line
              .trim()
              .replace(/^\||\|$/g, "")
              .split(/[|｜]/)
      ).map((x) => x.trim());
      if (cells.join("") === fields.join("") || !cells.some(Boolean)) continue;
      if (cells.length === 1) {
        const plain = cells[0];
        cells[0] = "";
        cells[1] = plain;
      }
      if (cells.length > fields.length)
        cells.splice(fields.length - 1, Infinity, cells.slice(fields.length - 1).join(" | "));
      batch.push(fields.map((_, i) => cells[i] || ""));
    }
    if (!batch.length)
      return say("内容を読み取れません。記入例を確認するか空欄を追加してください。");
    append(batch);
  };
  const actions = $("actions");
  if (kind !== "parenting") {
    button(actions, "JSON保存", () => {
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
    button(actions, "JSONから復元", () => file.click());
    file.onchange = async () => {
      const f = file.files[0];
      file.value = "";
      if (!f) return;
      try {
        if (f.size > 5000000) throw Error();
        const data = JSON.parse(await f.text());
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
        if (!confirm("この作業表と確認リストをファイルの内容に置き換えますか？")) return;
        rows = data.rows;
        checks = data.checks;
        render();
        say("復元しました。");
      } catch {
        say("復元できません。この作業表から保存したJSONを選んでください。");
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
  render();
})();
