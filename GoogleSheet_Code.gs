/**
 * ====================================================================
 *  CrazyCoding Quiz — Google Apps Script for Online Spreadsheet
 *  Created for: Mr. Ankush (Assistant Professor, CSE)
 *  Purpose: Automatically saves quiz results in Google Sheets in real-time
 * ====================================================================
 *
 * KAISE USE KAREIN (3 Aasan Steps):
 * 1. Apne Google Drive / sheets.new par jaakar ek Blank Sheet banayein.
 * 2. Menu mein 'Extensions' -> 'Apps Script' par click karein.
 * 3. Wahan ye poora code paste kar dein aur 'Deploy' -> 'New deployment' -> 'Web app' choose karein:
 *    - Execute as: Me (Aapka email)
 *    - Who has access: Anyone (Taaki students ka browser data bhej sake)
 * 4. Jo Web App URL milega, usse copy karke 'script.js' mein ya Spreadsheet page par paste kar dein!
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  // 30 seconds lock to prevent simultaneous writes collision
  lock.tryLock(30000);

  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();

    // Pehli baar: agar sheet empty hai to Header Row automatically banayega
    if (sheet.getLastRow() === 0) {
      var headers = [
        "Date & Time",
        "Quiz ID (QUID)",
        "Student Name",
        "Section",
        "WhatsApp (+91)",
        "Subject",
        "Score",
        "Total",
        "Percentage",
        "Status",
        "Time Taken",
        "Tab Switches"
      ];
      sheet.appendRow(headers);

      // Header row styling (Professional CrazyCoding Blue)
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground("#1e88e5");
      headerRange.setFontColor("#ffffff");
      headerRange.setFontWeight("bold");
      headerRange.setFontSize(11);
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    }

    // Data parse karein
    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    }

    var timestamp = data.timestamp || Utilities.formatDate(new Date(), "Asia/Kolkata", "dd/MM/yyyy, hh:mm:ss a");
    var quid = data.quid || "N/A";
    var name = data.name || "Student";
    var section = data.section || "I";
    var phone = data.phone || "";
    var subject = data.subject || data.subjectFull || (data.subjectCode ? (data.subjectCode + (data.subjectTitle ? " — " + data.subjectTitle : "")) : "Quiz");
    var correct = data.correct !== undefined ? data.correct : 0;
    var total = data.total !== undefined ? data.total : 100;
    var percent = (data.percent !== undefined ? data.percent : Math.round((correct / total) * 100)) + "%";
    var status = data.status || (correct >= 40 ? "PASSED" : "FAILED");
    var timeTaken = data.timeTaken || "N/A";
    var tabSwitches = data.tabSwitches !== undefined ? data.tabSwitches : 0;
    var xp = data.xp !== undefined ? Number(data.xp) || 0 : 0;
    var detailJson = "";
    if (Array.isArray(data.detailedReview)) {
      detailJson = JSON.stringify(data.detailedReview);
      if (detailJson.length > 48000) detailJson = "";
    }

    // Row append karein (Col 13 = XP, Col 14 = Detailed Q&A JSON)
    sheet.appendRow([
      timestamp,
      quid,
      name,
      section,
      phone,
      subject,
      correct,
      total,
      percent,
      status,
      timeTaken,
      tabSwitches,
      xp,
      detailJson
    ]);

    var lastRow = sheet.getLastRow();

    // Alignment and Status Color Formatting
    sheet.getRange(lastRow, 1, 1, 12).setVerticalAlignment("middle");
    sheet.getRange(lastRow, 4).setHorizontalAlignment("center"); // Section
    sheet.getRange(lastRow, 7, 1, 3).setHorizontalAlignment("center"); // Score, Total, %
    sheet.getRange(lastRow, 10).setHorizontalAlignment("center"); // Status
    sheet.getRange(lastRow, 11).setHorizontalAlignment("center"); // Time
    sheet.getRange(lastRow, 12).setHorizontalAlignment("center"); // Tab Switches

    var statusCell = sheet.getRange(lastRow, 10);
    if (status === "PASSED" || status.indexOf("PASS") !== -1) {
      statusCell.setBackground("#dcfce7"); // Light Green
      statusCell.setFontColor("#15803d"); // Dark Green
      statusCell.setFontWeight("bold");
    } else {
      statusCell.setBackground("#fee2e2"); // Light Red
      statusCell.setFontColor("#b91c1c"); // Dark Red
      statusCell.setFontWeight("bold");
    }

    // Tab switch warning highlight
    if (tabSwitches > 0) {
      var switchCell = sheet.getRange(lastRow, 12);
      switchCell.setBackground("#fee2e2");
      switchCell.setFontColor("#b91c1c");
      switchCell.setFontWeight("bold");
    }

    return ContentService.createTextOutput(JSON.stringify({
      result: "success",
      row: lastRow,
      message: "Student quiz result successfully recorded!"
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

// GET method: Pura live data JSON format mein return karta hai!
function doGet(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return ContentService.createTextOutput(JSON.stringify([])).setMimeType(ContentService.MimeType.JSON);
    }
    var maxCols = Math.max(12, Math.min(14, sheet.getLastColumn()));
    var rawRows = sheet.getRange(2, 1, lastRow - 1, maxCols).getValues();
    var dispRows = sheet.getRange(2, 1, lastRow - 1, maxCols).getDisplayValues();
    var reqQuid = (e && e.parameter && e.parameter.quid) ? String(e.parameter.quid).trim().toLowerCase() : "";
    var results = [];
    for (var i = 0; i < rawRows.length; i++) {
      var qVal = String(dispRows[i][1] || rawRows[i][1] || "").trim();
      if (reqQuid && qVal.toLowerCase() !== reqQuid) continue;
      var rawPct = String(dispRows[i][8] || rawRows[i][8] || "0").replace("%", "").trim();
      var parsedDetail = undefined;
      if (maxCols >= 14 && rawRows[i][13]) {
        try {
          var tmp = JSON.parse(String(rawRows[i][13]));
          if (Array.isArray(tmp) && tmp.length > 0) parsedDetail = tmp;
        } catch (errParse) {}
      }
      results.push({
        timestamp: dispRows[i][0] || String(rawRows[i][0] || ""),
        quid: qVal,
        name: dispRows[i][2] || rawRows[i][2] || "Student",
        section: dispRows[i][3] || rawRows[i][3] || "I",
        phone: String(dispRows[i][4] || rawRows[i][4] || "").trim(),
        subject: dispRows[i][5] || rawRows[i][5] || "",
        score: Number(rawRows[i][6]) || Number(dispRows[i][6]) || 0,
        total: Number(rawRows[i][7]) || Number(dispRows[i][7]) || 50,
        percent: parseFloat(rawPct) || 0,
        status: String(dispRows[i][9] || rawRows[i][9] || "").trim(),
        timeTaken: dispRows[i][10] || String(rawRows[i][10] || ""),
        tabSwitches: Number(rawRows[i][11]) || Number(dispRows[i][11]) || 0,
        xp: maxCols >= 13 ? (Number(rawRows[i][12]) || 0) : 0,
        detailedReview: parsedDetail,
        source: "google_sheet"
      });
    }
    return ContentService.createTextOutput(JSON.stringify(results, null, 2)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
