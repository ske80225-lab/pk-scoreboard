/**
 * PK対決スコアボード：記録の保存先（Google スプレッドシート）
 *
 * 使い方
 * 1. スプレッドシートの「拡張機能 > Apps Script」にこのファイルの中身を貼る
 * 2. 「プロジェクトの設定 > スクリプト プロパティ」に POST_KEY（合言葉）を追加
 * 3. 「デプロイ > 新しいデプロイ > ウェブアプリ」
 *    次のユーザーとして実行：自分 ／ アクセスできるユーザー：全員
 * 4. 表示された URL（…/exec）をアプリの GAS_URL に入れる
 *
 * シート「試合」に1試合1行で保存する。最後の列（data）がアプリ用の元データ。
 * 行を消すとアプリからも消える。data 以外の列は見やすくするための写しなので、直しても反映されない。
 */
const SHEET = '試合';
const HEAD = ['id', '日時', '対戦', 'スコア', '勝者', 'サドンデス', 'data'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function list_() {
  const sh = sheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const col = HEAD.length;
  return sh.getRange(2, col, n, 1).getValues()
    .map(r => { try { return JSON.parse(r[0]); } catch (e) { return null; } })
    .filter(r => r && r.id && Array.isArray(r.players));
}

function rowOf_(sh, id) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return -1;
  const ids = sh.getRange(2, 1, n, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return -1;
}

function rowData_(r) {
  const names = r.players.map(p => p.name);
  const d = new Date(r.date);
  return [
    r.id,
    Utilities.formatDate(d, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm'),
    names.join(' vs '),
    r.scores.join(' - '),
    names[r.winner] || '',
    r.sudden ? 'あり' : '',
    JSON.stringify(r),
  ];
}

function doGet() {
  return json_({ ok: true, matches: list_() });
}

// 本文は text/plain の JSON：{ key, ops: [{ op:'put', rec } | { op:'del', id }] }
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad' }); }
  const key = PropertiesService.getScriptProperties().getProperty('POST_KEY');
  if (!key || body.key !== key) return json_({ ok: false, error: 'key' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet_();
    (body.ops || []).forEach(o => {
      if (o.op === 'put' && o.rec && o.rec.id && Array.isArray(o.rec.players)) {
        const row = rowOf_(sh, o.rec.id);
        const vals = [rowData_(o.rec)];
        if (row > 0) sh.getRange(row, 1, 1, HEAD.length).setValues(vals);
        else sh.getRange(sh.getLastRow() + 1, 1, 1, HEAD.length).setValues(vals);
      } else if (o.op === 'del' && o.id) {
        const row = rowOf_(sh, o.id);
        if (row > 0) sh.deleteRow(row);
      }
    });
    return json_({ ok: true, matches: list_() });
  } finally {
    lock.releaseLock();
  }
}
