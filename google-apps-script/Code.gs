/**
 * Bà Xíu Food — Survey Web App backend (Google Apps Script).
 *
 * Receives JSON POSTs from the survey landing page and writes one row per
 * submission to the appropriate department sheet, plus an audit row to
 * `submissions_log`.
 *
 * Setup:
 *   1. Open the target Google Sheet (or create one).
 *   2. Extensions → Apps Script → paste the contents of this file.
 *   3. Project Settings → Script Properties → add `SHEET_ID` set to the
 *      spreadsheet ID (the long token in the sheet URL).
 *      OR leave it blank to use the bound sheet (SpreadsheetApp.getActive()).
 *   4. Deploy → New deployment → Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone (with the link)
 *      Copy the deployment URL into the frontend env: VITE_APPS_SCRIPT_URL.
 *   5. Re-deploy whenever you change this file (pick "Manage deployments"
 *      → edit → New version, so the URL stays the same).
 *
 * Security notes:
 *   - The Web App only accepts writes (no reads exposed).
 *   - The script chooses the destination sheet based on the validated
 *     `department` field — it never trusts a sheet name from the client.
 *   - Headers are auto-extended when new question keys appear so columns
 *     stay aligned with the source survey without manual edits.
 */

var DEPARTMENT_TO_SHEET = {
  ban_hang: 'ban_hang',
  soan_don: 'soan_don',
  bep: 'bep',
  quan_ly: 'quan_ly'
};

var BASE_COLUMNS = [
  'timestamp',
  'response_id',
  'department',
  'respondent_name',
  'user_agent',
  'source_url'
];

var LOG_COLUMNS = [
  'timestamp',
  'response_id',
  'department',
  'respondent_name',
  'status',
  'error_message',
  'payload_json'
];

function doPost(e) {
  var responseId = '';
  var department = '';
  var respondentName = '';
  var rawBody = '';
  try {
    rawBody = (e && e.postData && e.postData.contents) || '';
    var payload = JSON.parse(rawBody);

    department = String(payload.department || '');
    if (!DEPARTMENT_TO_SHEET.hasOwnProperty(department)) {
      throw new Error('Invalid department: ' + department);
    }
    responseId = String(payload.response_id || '');
    respondentName = String(payload.respondent_name || '');

    var sourceUrl = String(payload.source_url || '');
    var userAgent = '';
    if (e && e.parameter && e.parameter.ua) userAgent = String(e.parameter.ua);
    if (!userAgent) {
      // Apps Script does not expose UA from doPost; we rely on the client to
      // include it in `source_url` headers. Leave empty otherwise.
      userAgent = '';
    }

    var answers = payload.answers || {};
    if (typeof answers !== 'object' || Array.isArray(answers)) {
      throw new Error('answers must be an object');
    }

    var ss = openSpreadsheet_();
    var sheet = getOrCreateSheet_(ss, DEPARTMENT_TO_SHEET[department], BASE_COLUMNS);

    // Ensure all answer keys exist as columns.
    var answerKeys = Object.keys(answers).sort(byHierarchicalCode_);
    var headers = ensureHeaders_(sheet, BASE_COLUMNS, answerKeys);

    // Build the row in header order.
    var row = buildRow_(headers, {
      timestamp: new Date(),
      response_id: responseId,
      department: department,
      respondent_name: respondentName,
      user_agent: userAgent,
      source_url: sourceUrl
    }, answers);

    sheet.appendRow(row);

    writeLog_(ss, {
      timestamp: new Date(),
      response_id: responseId,
      department: department,
      respondent_name: respondentName,
      status: 'ok',
      error_message: '',
      payload_json: rawBody
    });

    return jsonResponse_({
      ok: true,
      response_id: responseId,
      message: 'Đã ghi nhận khảo sát'
    });
  } catch (err) {
    try {
      var ss2 = openSpreadsheet_();
      writeLog_(ss2, {
        timestamp: new Date(),
        response_id: responseId,
        department: department,
        respondent_name: respondentName,
        status: 'error',
        error_message: String(err && err.message ? err.message : err),
        payload_json: rawBody
      });
    } catch (logErr) {
      // ignore
    }
    return jsonResponse_({
      ok: false,
      message: 'Không thể lưu dữ liệu. Vui lòng thử lại.'
    });
  }
}

function doGet() {
  // Health-check; never expose data.
  return jsonResponse_({ ok: true, message: 'BXF Survey endpoint up' });
}

function openSpreadsheet_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  var bound = SpreadsheetApp.getActive();
  if (bound) return bound;
  throw new Error(
    'No spreadsheet bound and SHEET_ID script property is missing. ' +
    'Set Script Properties → SHEET_ID, or bind the script to a sheet.'
  );
}

function getOrCreateSheet_(ss, name, baseColumns) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, baseColumns.length).setValues([baseColumns]);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, baseColumns.length).setValues([baseColumns]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function ensureHeaders_(sheet, baseColumns, answerKeys) {
  var lastCol = Math.max(sheet.getLastColumn(), baseColumns.length);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];

  // If header row was blank, seed with base columns.
  var hasAny = false;
  for (var i = 0; i < headers.length; i++) {
    if (headers[i]) { hasAny = true; break; }
  }
  if (!hasAny) {
    sheet.getRange(1, 1, 1, baseColumns.length).setValues([baseColumns]);
    headers = baseColumns.slice();
  }

  // Make sure base columns are present at the start.
  for (var b = 0; b < baseColumns.length; b++) {
    if (headers.indexOf(baseColumns[b]) === -1) {
      headers.push(baseColumns[b]);
    }
  }

  // Append any new answer keys.
  var existing = {};
  for (var h = 0; h < headers.length; h++) existing[headers[h]] = true;
  var changed = false;
  for (var k = 0; k < answerKeys.length; k++) {
    var key = answerKeys[k];
    if (!existing[key]) {
      headers.push(key);
      existing[key] = true;
      changed = true;
    }
  }
  if (changed || headers.length > sheet.getLastColumn()) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  }
  return headers;
}

function buildRow_(headers, baseValues, answers) {
  var row = [];
  for (var i = 0; i < headers.length; i++) {
    var col = headers[i];
    if (Object.prototype.hasOwnProperty.call(baseValues, col)) {
      row.push(baseValues[col]);
    } else if (Object.prototype.hasOwnProperty.call(answers, col)) {
      var v = answers[col];
      if (v === null || v === undefined) {
        row.push('');
      } else if (typeof v === 'object') {
        row.push(JSON.stringify(v));
      } else {
        row.push(v);
      }
    } else {
      row.push('');
    }
  }
  return row;
}

function writeLog_(ss, entry) {
  var sheet = getOrCreateSheet_(ss, 'submissions_log', LOG_COLUMNS);
  var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn() || LOG_COLUMNS.length).getValues()[0];
  // Normalize log headers in case the sheet was created with fewer columns.
  var needWrite = false;
  for (var i = 0; i < LOG_COLUMNS.length; i++) {
    if (headers[i] !== LOG_COLUMNS[i]) { needWrite = true; break; }
  }
  if (needWrite) {
    sheet.getRange(1, 1, 1, LOG_COLUMNS.length).setValues([LOG_COLUMNS]);
    headers = LOG_COLUMNS.slice();
  }
  var row = LOG_COLUMNS.map(function (col) {
    return Object.prototype.hasOwnProperty.call(entry, col) ? entry[col] : '';
  });
  sheet.appendRow(row);
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Comparator that sorts strings by hierarchical question code (e.g. "1.10.2"
 * after "1.9.1") with sub-keys following their parent code. Falls back to
 * lexicographic order for non-numeric segments.
 */
function byHierarchicalCode_(a, b) {
  var as = String(a).split('.');
  var bs = String(b).split('.');
  var n = Math.min(as.length, bs.length);
  for (var i = 0; i < n; i++) {
    var ai = as[i];
    var bi = bs[i];
    var an = parseInt(ai, 10);
    var bn = parseInt(bi, 10);
    var aIsNum = !isNaN(an) && String(an) === ai;
    var bIsNum = !isNaN(bn) && String(bn) === bi;
    if (aIsNum && bIsNum) {
      if (an !== bn) return an - bn;
    } else {
      if (ai < bi) return -1;
      if (ai > bi) return 1;
    }
  }
  return as.length - bs.length;
}
