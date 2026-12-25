const id=x=>document.getElementById(x),pan=[...document.querySelectorAll('.panel')];
const put=(node,html)=>node.insertAdjacentHTML('beforeend',html);
function fold(p,title,ids){
 let box=document.createElement('details');box.innerHTML='<summary>'+title+'</summary>';p.append(box);for(let x of ids)box.append(id(x).closest('label'));return box
}
pan[0].querySelector('p').textContent='日付が決まっていなくても進めます。';
let when=fold(pan[0],'入園・退園の時間を指定する',['arrival','leave','leaveTime']);
for(let k of ['arrival','leave'])id(k).selectedIndex=id(k).options.length-1;
let party=fold(pan[1],'年齢・身長・同行者への配慮を追加',['ages','heights','companions']);
pan[1].querySelector('p').textContent='人数を確認してください。お子さまの身長は任意です。';
function kids(){for(let k of ['ages','heights'])id(k).closest('label').hidden=!+id('children').value}
id('children').oninput=kids;kids();
pan[0].querySelector('.grid').append(...['adults','children'].map(x=>id(x).closest('label')));pan[0].querySelector('h2').textContent='パーク・日程・人数';pan[0].querySelector('p').remove();pan[0].append(party);pan[1].remove();
let pitch=document.createElement('div');pitch.id='pitch';pitch.innerHTML='<strong>あなたに合う、パークの回り方。</strong><p>希望を選んで、相談文をAIに貼るだけ。混んだときの代案まで、ひとつのプランに。</p><div class="extras">Google マップで徒歩経路を確認<br>Google カレンダーに予定を一括登録</div><small>対応するAIで利用できます。予定の登録は任意です。</small>';
document.querySelector('.progress').after(pitch);
let picks=document.createElement('section');picks.className='pick';picks.innerHTML='<h2>今回、いちばん大切なのは？</h2><p>迷ったら「おまかせ」でOK。</p><div id="modes"></div>';
pan[2].before(picks);
const modes=['おまかせ','待ち時間を短く','歩く距離を短く','子どものペース','ショー中心','費用を抑える'];let mode=0;
modes.forEach((x,i)=>{let b=document.createElement('button');b.type='button';b.textContent=x;b.setAttribute('aria-pressed',i===0);b.onclick=()=>{mode=i;[...id('modes').children].forEach(e=>e.setAttribute('aria-pressed',e===b))};id('modes').append(b)});
pan[2].querySelector('input').checked=false;
pan[2].querySelector('h2').textContent='楽しみたいこと';pan[2].querySelector('p').textContent='いくつでも選べます。未選択でもOK。';
let extra=fold(pan[3],'食事・予算・有料パスなどを詳しく指定',['pace','meal','dpa','budget','notes']);
pan[3].querySelector('.section-heading').remove();
extra.before(Object.assign(document.createElement('label'),{textContent:'予約済みの予定（任意）'}));extra.previousSibling.innerHTML+='<input id="fixed" placeholder="例：12:30 昼食、15:00 ショー">';
id('budget').closest('label').insertAdjacentHTML('afterend','<label hidden id="limitLabel">予算の上限と範囲<input id="limit" placeholder="例：有料パスは全員で合計6,000円"></label>');
id('budget').onchange=()=>id('limitLabel').hidden=id('budget').selectedIndex!==3;
pan.forEach(p=>p.querySelector('.step')?.remove());
id('next').textContent='次へ　楽しみ方を選ぶ →';const tip=document.createElement('div');tip.className='routeTip';tip.innerHTML='徒歩経路と、日付が決まっていれば一括登録用のファイルもAIに依頼します。';document.querySelector('.controls').prepend(tip);
id('generate').textContent='相談文を作る →';
const result=pan[4],prompt=id('prompt'),copy=id('copy'),share=id('share'),links=[...result.querySelectorAll('a.ai-card')];
result.innerHTML='<h2>相談文ができました</h2><div id="brief"></div><div id="out"></div><p id="status" role="status"></p><div id="links"></div><small>AIには自動送信されません。ファイル作成にはChatGPTがおすすめです。</small><details id="guide"><summary>徒歩経路を見る・予定をまとめて登録する</summary><p>どちらも任意です。AIの回答だけでプランを確認できます。</p><b>Google マップ</b><p>回答の「徒歩経路」を開きます。園内の通行可否は公式マップで確認してください。</p><b>Google カレンダー</b><p>来園日が未定なら、同じAIに日付を伝えます。回答の予定表を確認し、添付ファイル（.ics）を保存します。</p><p>パソコンで<a href="https://calendar.google.com/calendar/u/0/r/settings/export" target="_blank" rel="noopener">インポート画面を開く ↗</a>。ファイルと追加先を選び、「インポート」を一度押します。</p><small>AIによってはファイルやリンクを作れません。再取り込みは重複の原因になります。</small></details><details id="review"><summary>相談文を確認・共有する</summary></details><p class="fine">当日の運営状況は公式アプリでご確認ください。</p>';
copy.className='primary';copy.textContent='相談文をコピー';id('out').append(copy);links.forEach(a=>{a.textContent=a.querySelector('b').textContent.replace('Microsoft ','')+' ↗';id('links').append(a)});id('review').append(prompt,share);
const form=id('planner-form'),nav=[...document.querySelectorAll('nav button')];let step=0;
function make(){
 const v=k=>id(k).value.trim()||'未定',child=+v('children'),park=v('park'),day=v('visitDate'),focus=modes[mode],wants=[...form.querySelectorAll(':checked')].filter(e=>e.name==='interests').map(e=>e.value);
 const group='大人'+v('adults')+'人・子ども'+child+'人';
 const main=v('mustDo'),reserve=v('fixed');
 id('brief').textContent=[park,day==='未定'?'日付未定':day,group,focus,main==='未定'?'':'最優先：'+main].filter(Boolean).join('\n');
 return [
 '東京ディズニーリゾートで、同行者全員が無理なく楽しめるプランを日本語で作ってください。スマホで当日すぐ読める長さで、候補の比較はあなたが行い、いちばん合う順路を選んでください。',
 '【今回の条件】',park+' ／ '+day+' ／ '+group,
 '入園：'+v('arrival')+'　退園：'+v('leave')+(id('leave').selectedIndex===3?' '+v('leaveTime'):''),
 child?'子ども：年齢 '+v('ages')+'、身長 '+v('heights')+'。不明な身長や年齢は推測しない。利用条件は公式で確認し、乗れない場合は同じエリアで一緒に楽しめる代案を。':'',
 '最も重視：'+focus+'。'+['希望から優先順位を決め、その理由を一言で。','長待ちを避けるため、並ぶのを見送る判断基準と近くの代案を。','隣接エリアをひとまとまりにし、往復と遠回りを減らす。','疲れる前の休憩・トイレと、早めに帰る場合の切り上げ地点を。','鑑賞場所への移動・待機を確保。抽選に外れた場合の動きも。','追加課金なしを基本に、無料で満足度を上げる順路を。'][mode],
 '楽しみたいこと：'+(wants.join('、')||'おまかせ'),
 ...[['mustDo','最優先の体験'],['avoid','苦手・避けたいこと'],['fixed','予約済み・固定予定'],['companions','同行者への配慮'],['pace','ペース'],['meal','食事'],['budget','費用'],['dpa','ディズニー・プレミアアクセス（DPA）'],['notes','補足']].map(([k,l])=>v(k)==='未定'?'':l+'：'+v(k)),
 id('budget').selectedIndex===3?'予算の上限と範囲：'+v('limit'):'',
 '【計画のルール】',
 ['ランド内で完結。','シー内で完結。','別日としてパークごとに1案。日付の対応を勝手に決めない。','条件に合うパークを一つ選び、もう一方との違いを一言で。'][id('park').selectedIndex],
 '固定予定・退園時刻・利用条件・苦手なことを守り、次に最優先の体験を軸にする。パーク違い、休止、時間や予算の矛盾があれば冒頭で指摘し、無理に予定に入れず代案を選ぶ。未定事項は仮定を明記。移動、待機、食事、休憩、退園口までの余裕を含める。予約済みと提案を区別。',
 day==='未定'?'日程未定なので具体的な開園・公演時刻を置かず、入園からの相対時間で。':'検索可能なら指定日の公式情報を確認。対象日のデータがなければ、時間帯を目安として示す。',
 '営業時間、施設休止、ショー、入場条件、抽選・パスの対象や料金は公式情報を優先。確認した項目には公式URLと確認日を添える。検索できない場合はその旨を明記し、未確認事項は「要確認」。待ち時間、空き、販売状況、予約の成立を創作しない。',
 id('dpa').selectedIndex===0?'DPAを使わない前提で組む。':'DPAが希望に合う場合だけ優先候補と理由、買わない場合の代案を。人数分の予算を考慮し、未確認料金を断定しない。',
 '【回答】① 結論と入園直後の行動を2行。② 日ごとに「開始｜終了｜施設名｜行動｜混んだら」の表を1つ。日本時間の目安で5〜8行、重複なし。地図で探せる正式名を使う。③ 表の直後に次の経路と予定ファイル。④ 雨・遅れで省くもの、公式アプリで確認することを簡潔に。',
 '【徒歩経路】表の施設を朝から最後まで順に結ぶ。代案・検索不能な場所・連続重複を除く。各地点にパーク名を付けUTF-8でURLエンコード。https://www.google.com/maps/dir/?api=1&origin=出発地&destination=終点&waypoints=経由地1%7C経由地2&travelmode=walking の値を置換し「徒歩経路① 出発地→終点」形式のクリック可能なMarkdownリンクで表示。経由は最大3か所、次は前の終点から。2地点ならwaypointsを省略。施設検索リンク不可。園内は公式マップも確認するよう一言。',
 day==='未定'||id('park').selectedIndex===2?'【日付確認】今はファイルを作らず、最後に各パークの来園日を質問。回答後に日付と時刻を確定し以下を実行。':'',
 '【予定の一括登録】日付確定後、同じ表からGoogleカレンダー用disney-plan.icsを実際に生成し、ダウンロードできる添付ファイルで提供。表の開始・終了がある各行を1件ずつ。代案は除外。UTF-8、RFC5545、1つのVCALENDAR、各VEVENTに固有UID、DTSTAMP、DTSTART、DTEND、SUMMARY（施設名と行動）、LOCATION（パーク名と施設名）。日本時間から9時間引いたUTCでZを付ける。通知・招待・個人情報なし。表と全件の日時、経路の順番を照合。PC版Googleカレンダーで設定→インポート/エクスポート→ファイルと追加先を選ぶ手順を一言。生成不可ならその旨だけ伝え、架空リンクやコードは出さない。',
 ].filter(Boolean).join('\n')
}
function go(i){
 if(i>0){for(let k of ['adults','children'])id(k).required=true;id('adults').setCustomValidity(+id('adults').value+ +id('children').value===0?'人数を1人以上にしてください。':'');id('leaveTime').required=id('leave').selectedIndex===3;let bad=form.querySelector(':invalid');if(bad){go(0);if(bad.closest('details'))bad.closest('details').open=true;bad.reportValidity();return}}
 tip.hidden=i!==1;step=i;document.body.dataset.step=i;pan.forEach((p,j)=>p.hidden=Math.floor(j/2)!==i);pitch.hidden=i!==0;picks.hidden=i!==1;nav.forEach((b,j)=>b.setAttribute('aria-current',i===j?'step':'false'));id('prev').hidden=!i;id('next').hidden=i!==0;id('generate').hidden=i!==1;
 id('count').textContent=(i+1)+' / 3';document.querySelector('.progress i').style.width=(i+1)*100/3+'%';document.querySelector('.hero').style.backgroundPosition='center '+i*50+'%';document.querySelector('.hero h2').textContent=['いつ、誰と行く？','どんな一日にしたい？','あとはAIに貼るだけ！'][i];
 if(i===2){prompt.value=make();id('guide').open=false;id('review').open=false;copy.textContent='相談文をコピー';id('status').textContent='コピーしたら、下からAIを選んで貼り付け、送信してください。'}
 window.scrollTo(0,0)
}
id('adults').oninput=()=>id('adults').setCustomValidity('');id('leave').onchange=()=>id('leave-time-wrap').classList.toggle('hidden',id('leave').selectedIndex!==3);
nav.forEach((b,i)=>b.onclick=()=>go(i));id('next').onclick=()=>go(1);id('generate').onclick=()=>go(2);id('prev').onclick=()=>go(step-1);id('help').onclick=()=>id('helpDialog').showModal();form.onsubmit=e=>e.preventDefault();
copy.onclick=async()=>{
 const text=prompt.value,status=id('status'),review=id('review');
 const done=()=>{copy.textContent='✓ 相談文をコピーしました';status.textContent='AIを開いて貼り付け、送信してください。'};
 const select=()=>{review.open=true;prompt.focus();prompt.select();prompt.setSelectionRange(0,text.length)};
 try{await navigator.clipboard.writeText(text);done();return}catch{}
 const wasOpen=review.open;select();
 let ok=false;try{ok=document.execCommand('copy')}catch{}
 if(ok){review.open=wasOpen;copy.focus();done();return}
 copy.textContent='もう一度コピーする';status.textContent='自動コピーできませんでした。選択された文章を Ctrl+C（Macは⌘C）または長押しでコピーしてください。';
 review.querySelector('summary').textContent='自動コピーできませんでした。下の全文を手動でコピー';select();
};
share.onclick=async()=>{if(!navigator.share)return copy.click();try{await navigator.share({text:prompt.value})}catch(e){if(e.name!=='AbortError')copy.click()}};
go(0);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'}).then(reg => reg.update()).catch(()=>{}));
}
