/**
 * CrazyCoding Encrypted Quiz Vault (vault_crypto.js)
 * Protects MCQ questions, answers, explanations, and active sessions
 * using RC4 stream encryption + per-chunk salt + one-time sealed client claim.
 */
(function (global) {
  'use strict';

  const _kParts = ['CCQ', '2026', 'MrAnkush', 'CSE#Vault', '9568'];
  function _masterKey() {
    return _kParts.join('::');
  }

  // Pure-JS UTF-8 + Base64 codec (works identically in browsers & Node vm)
  const _B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  function _bytesToB64(bytes) {
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i];
      const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      const n = (a << 16) | (b << 8) | c;
      out += _B64[(n >>> 18) & 63];
      out += _B64[(n >>> 12) & 63];
      out += i + 1 < bytes.length ? _B64[(n >>> 6) & 63] : '=';
      out += i + 2 < bytes.length ? _B64[n & 63] : '=';
    }
    return out;
  }

  function _b64ToBytes(b64) {
    const clean = String(b64).replace(/[^A-Za-z0-9+/=]/g, '');
    const out = [];
    for (let i = 0; i < clean.length; i += 4) {
      const c1 = _B64.indexOf(clean[i]);
      const c2 = _B64.indexOf(clean[i + 1]);
      const c3 = clean[i + 2] === '=' ? -1 : _B64.indexOf(clean[i + 2]);
      const c4 = clean[i + 3] === '=' ? -1 : _B64.indexOf(clean[i + 3]);
      if (c1 < 0 || c2 < 0) break;
      out.push((c1 << 2) | (c2 >> 4));
      if (c3 >= 0) out.push(((c2 & 15) << 4) | (c3 >> 2));
      if (c4 >= 0) out.push(((c3 & 3) << 6) | c4);
    }
    return new Uint8Array(out);
  }

  function _strToUtf8Bytes(str) {
    const encoded = unescape(encodeURIComponent(str));
    const arr = new Uint8Array(encoded.length);
    for (let i = 0; i < encoded.length; i++) arr[i] = encoded.charCodeAt(i);
    return arr;
  }

  function _utf8BytesToStr(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return decodeURIComponent(escape(bin));
  }

  function _rc4Transform(dataBytes, keyStr) {
    const s = new Uint8Array(256);
    for (let i = 0; i < 256; i++) s[i] = i;
    let j = 0;
    const kLen = keyStr.length;
    for (let i = 0; i < 256; i++) {
      j = (j + s[i] + keyStr.charCodeAt(i % kLen)) & 255;
      const tmp = s[i]; s[i] = s[j]; s[j] = tmp;
    }
    const out = new Uint8Array(dataBytes.length);
    let a = 0, b = 0;
    for (let idx = 0; idx < dataBytes.length; idx++) {
      a = (a + 1) & 255;
      b = (b + s[a]) & 255;
      const tmp = s[a]; s[a] = s[b]; s[b] = tmp;
      const kByte = s[(s[a] + s[b]) & 255];
      out[idx] = dataBytes[idx] ^ kByte;
    }
    return out;
  }

  function _randomSalt(len = 10) {
    const hex = '0123456789abcdef';
    let s = '';
    for (let i = 0; i < len; i++) s += hex[Math.floor(Math.random() * 16)];
    return s;
  }

  function encryptText(plain, customSalt) {
    const salt = customSalt || _randomSalt(12);
    const bytes = _strToUtf8Bytes(String(plain));
    const xored = _rc4Transform(bytes, _masterKey() + '::' + salt);
    return 'CCQ2::' + salt + '::' + _bytesToB64(xored);
  }

  function decryptText(token) {
    if (typeof token !== 'string' || !token.startsWith('CCQ2::')) {
      throw new Error('Invalid CCQ2 cipher payload');
    }
    const parts = token.split('::');
    if (parts.length < 3) throw new Error('Malformed CCQ2 token');
    const salt = parts[1];
    const b64 = parts.slice(2).join('::');
    const cipherBytes = _b64ToBytes(b64);
    const plainBytes = _rc4Transform(cipherBytes, _masterKey() + '::' + salt);
    return _utf8BytesToStr(plainBytes);
  }

  // Private vault state (never exposed directly on window)
  const _chunks = [];
  const _codeToChunks = Object.create(null);
  const _unitCounts = Object.create(null);
  const _answerMap = new Map();
  let _tokenSeq = 0;
  let _claimed = false;

  function mount(cipherBlob, countsMeta) {
    if (typeof cipherBlob !== 'string' || !cipherBlob.startsWith('CCQ2::')) return;
    const chunkIdx = _chunks.length;
    _chunks.push({ cipher: cipherBlob, decoded: null });
    if (countsMeta && typeof countsMeta === 'object') {
      Object.keys(countsMeta).forEach(code => {
        if (!_codeToChunks[code]) _codeToChunks[code] = [];
        if (!_codeToChunks[code].includes(chunkIdx)) _codeToChunks[code].push(chunkIdx);
        if (!_unitCounts[code]) _unitCounts[code] = Object.create(null);
        const meta = countsMeta[code] || {};
        Object.keys(meta).forEach(uKey => {
          _unitCounts[code][uKey] = (_unitCounts[code][uKey] || 0) + (meta[uKey] || 0);
        });
      });
    }
  }

  function getUnitCount(code, unitKey) {
    return (_unitCounts[code] && _unitCounts[code][unitKey]) ? _unitCounts[code][unitKey] : 0;
  }

  function drawUnit(code, unitKey) {
    const chunkIds = _codeToChunks[code] || [];
    const merged = [];
    for (let i = 0; i < chunkIds.length; i++) {
      const ch = _chunks[chunkIds[i]];
      if (!ch) continue;
      if (!ch.decoded) {
        ch.decoded = JSON.parse(decryptText(ch.cipher));
      }
      const subj = ch.decoded[code];
      if (subj && Array.isArray(subj[unitKey])) {
        const list = subj[unitKey];
        for (let j = 0; j < list.length; j++) {
          const item = list[j];
          merged.push({
            q: item.q,
            options: item.options.slice(),
            correct: item.correct,
            explanation: item.explanation,
            example: item.example || '',
            priority: !!item.priority
          });
        }
      }
    }
    return merged;
  }

  function sealAnswer(payload) {
    _tokenSeq++;
    const tok = 'ak_' + _tokenSeq + '_' + Math.random().toString(36).slice(2, 10);
    _answerMap.set(tok, {
      correct: payload.correct,
      explanation: payload.explanation || '',
      example: payload.example || ''
    });
    return tok;
  }

  function unsealAnswer(tok) {
    if (!tok || !_answerMap.has(tok)) return { correct: 0, explanation: '', example: '' };
    return _answerMap.get(tok);
  }

  function sealJson(obj) {
    return encryptText(JSON.stringify(obj));
  }

  function unsealJson(str) {
    return JSON.parse(decryptText(str));
  }

  function exportQuestionForStorage(q) {
    const ans = unsealAnswer(q._ak);
    return {
      q: q.q,
      options: q.options,
      _sa: encryptText(JSON.stringify(ans))
    };
  }

  function restoreQuestionFromStorage(item) {
    let ans = { correct: 0, explanation: '', example: '' };
    if (item && typeof item._sa === 'string') {
      try { ans = JSON.parse(decryptText(item._sa)); } catch (e) {}
    } else if (item && typeof item.correct === 'number') {
      ans = { correct: item.correct, explanation: item.explanation || '', example: item.example || '' };
    }
    return {
      q: item.q,
      options: Array.isArray(item.options) ? item.options.slice() : [],
      _ak: sealAnswer(ans)
    };
  }

  function claimVaultClient() {
    if (_claimed) return null;
    _claimed = true;
    return Object.freeze({
      getUnitCount,
      drawUnit,
      sealAnswer,
      unsealAnswer,
      sealJson,
      unsealJson,
      exportQuestionForStorage,
      restoreQuestionFromStorage
    });
  }

  global.__CCQ_VAULT = Object.freeze({
    mount,
    claimVaultClient
  });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { encryptText, decryptText };
  }
})(typeof window !== 'undefined' ? window : globalThis);
