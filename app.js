const $ = id => document.getElementById(id);
const form = $("planner-form");
const toast = $("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}
$("leave").addEventListener("change", () => {
  $("leave-time-wrap").classList.toggle("hidden", $("leave").value !== "指定時刻がある");
});

function val(id, fallback="未指定") {
  const value = $(id).value.trim();
  return value || fallback;
}
function checkedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(el => el.value);
}
function makePrompt() {
  const interests = checkedValues("interests");
  const park = val("park");
  const date = val("visitDate", "未定");
  const leaveTime = $("leave").value === "指定時刻がある" ? `（希望：${val("leaveTime")}）` : "";
  const mustDo = val("mustDo", "特になし");
  const avoid = val("avoid", "特になし");
  const companions = val("companions", "特になし");
  const notes = val("notes", "特になし");
  const party = `大人${val("adults","0")}名、子ども${val("children","0")}名`;
  return `あなたは東京ディズニーリゾートに詳しい、実用的で親身なパーク計画コンシェルジュです。以下の条件に合わせて、実行しやすく満足度の高い当日のプランを日本語で提案してください。

【来園条件】
・パーク：${park}
・来園日：${date}
・入園時間：${val("arrival")}
・退園時間：${val("leave")}${leaveTime}
・人数：${party}
・子どもの年齢：${val("ages","未指定")}
・子どもの身長：${val("heights","未入力（身長制限のある施設は利用条件を個別に確認し、身長を推測しないこと）")}
・同行者について：${companions}

【希望】
・楽しみたいこと：${interests.length ? interests.join("、") : "バランスよく楽しみたい"}
・絶対に体験したいこと：${mustDo}
・避けたいこと・苦手なこと：${avoid}
・当日のペース：${val("pace")}
・DPAの利用方針：${val("dpa")}
・費用について：${val("budget")}
・食事：${val("meal")}
・その他：${notes}

【必ず守ってほしいこと】
1. 来園日が指定されている場合は、回答時点で確認できる最新情報をWeb検索し、東京ディズニーリゾート公式サイト・公式アプリの情報を優先してください。
2. 営業時間、休止施設、ショー・パレードの開催、エントリー受付、スタンバイパス、DPAの対象施設・価格・販売状況・利用条件など、変わりやすい情報は古い情報で断定しないでください。確認できない場合は「要確認」と明記してください。
3. 公式情報で確認できない運営内容や待ち時間を作り上げないでください。待ち時間は予測と実績を区別してください。
4. 子どもの年齢・入力された身長を考慮し、身長制限のある施設は公式情報で利用条件を確認してください。身長が未入力の場合は推測せず、必要に応じて確認事項として示してください。同行者の体力、移動距離、休憩・トイレの時間も考慮し、詰め込みすぎない現実的な計画にしてください。
5. DPAは購入をあおらず、希望予算と優先順位に沿って、購入候補・購入するなら優先したい順番・購入しない場合の代替案を説明してください。販売状況や購入可能性を保証しないでください。
6. エリア間の移動を考慮し、行ったり来たりが少ない順路にしてください。時間指定のショーや予約がある場合は、それを軸に組み立ててください。
7. 料金・予約・利用条件は公式情報を優先し、情報を確認した日付を記載してください。

【回答してほしい内容】
① 今回の条件に合った楽しみ方の方針と、最初に押さえるべきポイント
② 朝から退園までの時間帯別スケジュール（移動・待ち時間・食事・休憩も考慮）
③ 優先して体験したい施設・ショーなどの順番と、その理由
④ DPAを利用する場合の候補と優先順位、利用しない場合の代替案
⑤ 食事・休憩のおすすめタイミングと選び方
⑥ 混雑・雨・対象施設の休止など、当日の状況が違った場合の代替プラン
⑦ 来園前に確認・準備しておくこと
⑧ 公式情報の参照先リンクと、確認できなかった事項

条件が足りない場合は、勝手に決めつけず、必要な前提を明示したうえで提案してください。最初に結論を簡潔に示し、その後に具体的なスケジュールを表形式でまとめてください。`;
}
const panels=[...form.querySelectorAll('.panel')]
const stages=[...document.querySelectorAll('nav button')]
let step=0
function show(i,move=true){
 if(i>0){
  const bad=form.querySelector(':invalid')
  if(bad){show(0);bad.reportValidity();return}
 }
 step=i
 panels.forEach((p,j)=>p.hidden=Math.floor(j/2)!==i)
 stages.forEach((b,j)=>b.setAttribute('aria-current',i===j?'step':'false'))
 $('prev').hidden=i===0
 $('next').hidden=i!==0
 $('generate').hidden=i!==1
 $('count').textContent=(i+1)+' / 3'
 document.querySelector('.progress i').style.width=(i+1)*100/3+'%'
 document.querySelector('.hero').style.backgroundPosition='center '+i*50+'%'
 const title=document.querySelector('.hero h2')
 title.textContent=['どのパークに遊びに行く？','いちばん楽しみなことは何かな？','相談文ができたよ。AIに貼り付けてね！'][i]
 if(i===2){
  $('prompt').value=makePrompt() + "\n\n回答をアプリで見返すため、上記の回答と注意事項はそのままに、最後に次の見出しで要点を表にまとめてください。各候補は1行で、分からない欄は「未確認」。セル内に縦棒・改行は使わず、合計行や説明文は含めません。時刻は計画上の目安。予約や販売状況を断定しない。\n【当日の行動表ここから】\n| 時刻 | 行動 | 区分 | 場所・確認事項 |\n|---|---|---|---|\n（ここにデータ行。括弧の説明は出力不要）\n【当日の行動表ここまで】"
  $('prompt').scrollTop=0
  $('result-area').classList.remove('hidden')
  $('recap').textContent=[val('park'),val('visitDate','来園日未定')+'　大人'+val('adults','0')+'名・子ども'+val('children','0')+'名','DPA　'+val('dpa')].join('\n')
 }
 if(move){title.focus({preventScroll:true});window.scrollTo(0,0)}
}
stages.forEach((b,i)=>b.onclick=()=>show(i))
$('next').onclick=()=>show(1)
$('prev').onclick=()=>show(step-1)
$('generate').onclick=()=>show(2)
$('help').onclick=()=>$('helpDialog').showModal()
form.onsubmit=e=>e.preventDefault()
show(0,false)
$("copy").addEventListener("click", async () => {
  const text = $("prompt").value;
  try {
    await navigator.clipboard.writeText(text);
    showToast("相談文をコピーしました。AIに貼り付けてください。");
  } catch {
    $("prompt").focus(); $("prompt").select();
    const ok = document.execCommand("copy");
    showToast(ok ? "相談文をコピーしました。" : "文章を選択しました。長押ししてコピーしてください。");
  }
});
$("share").addEventListener("click", async () => {
  const text = $("prompt").value;
  if (navigator.share) {
    try { await navigator.share({title:"ディズニー攻略の相談", text}); }
    catch (e) { if (e.name !== "AbortError") showToast("共有できませんでした。コピーをご利用ください。"); }
  } else {
    try { await navigator.clipboard.writeText(text); showToast("共有機能がないため、文章をコピーしました。"); }
    catch { showToast("コピー機能をご利用ください。"); }
  }
});
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(reg => reg.update()).catch(()=>{}));
}
