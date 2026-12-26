/* SchemeFinder – eligibility matcher (pure logic, no DOM).
 * Works in the browser (window.SF_MATCHER) and in Node (module.exports) for tests.
 *
 * profile = { state:'TN', age:34, gender:'female'|'male'|'other',
 *             occ:'farmer'|..., income:0..5 (band index, 5 = unknown),
 *             cat:'general'|'obc'|'sc'|'st', area:'rural'|'urban',
 *             flags:['disability', ...] }
 */
(function (root) {
  'use strict';

  // [low, high] of each income band in INR per year. Index 5 = prefer not to say.
  var BANDS = [[0, 100000], [100000, 250000], [250000, 500000], [500000, 800000], [800000, Infinity], null];

  function inList(list, v) { return !list || list.indexOf(v) !== -1; }
  function has(profile, f) { return (profile.flags || []).indexOf(f) !== -1; }

  // Does a single clause object ({gender, cat, flags, ...}) match the profile?
  function clauseOk(c, p) {
    if (c.gender && !inList(c.gender, p.gender)) return false;
    if (c.cat && !inList(c.cat, p.cat)) return false;
    if (c.occ && !inList(c.occ, p.occ)) return false;
    if (c.flags) for (var i = 0; i < c.flags.length; i++) if (!has(p, c.flags[i])) return false;
    return true;
  }

  /**
   * @returns {{status:'strong'|'possible'|'no', score:number,
   *            reasons:Array<{k:string,p?:object}>, checks:Array<{k:string,p?:object}>}}
   */
  function matchScheme(s, p) {
    var r = s.rules || {};
    var reasons = [], checks = [], score = 0;
    var NO = { status: 'no', score: 0, reasons: [], checks: [] };

    // State
    if (s.st) {
      if (s.st !== p.state) return NO;
      reasons.push({ k: 'state' }); score += 12;
    }

    // Age
    if (r.ageMin != null || r.ageMax != null) {
      if (typeof p.age !== 'number' || isNaN(p.age)) return NO;
      if (r.ageMin != null && p.age < r.ageMin) return NO;
      if (r.ageMax != null && p.age > r.ageMax) return NO;
      reasons.push({ k: 'age', p: { age: p.age } }); score += 6;
    }

    // Gender
    if (r.gender) {
      if (!inList(r.gender, p.gender)) return NO;
      reasons.push({ k: 'gender_' + p.gender }); score += 6;
    }

    // Occupation
    if (r.occ) {
      if (!inList(r.occ, p.occ)) return NO;
      reasons.push({ k: 'occ_' + p.occ }); score += 8;
    }

    // Social category
    if (r.cat) {
      if (!inList(r.cat, p.cat)) return NO;
      reasons.push({ k: 'cat_' + p.cat }); score += 8;
    }

    // Area (rural / urban)
    if (r.area) {
      if (p.area !== r.area) return NO;
      reasons.push({ k: 'area_' + p.area }); score += 5;
    }

    // Required flags (ALL)
    if (r.flags) {
      for (var i = 0; i < r.flags.length; i++) {
        if (!has(p, r.flags[i])) return NO;
        reasons.push({ k: 'flag_' + r.flags[i] }); score += 8;
      }
    }

    // At least one of these flags
    if (r.flagsAny) {
      var hit = null;
      for (var j = 0; j < r.flagsAny.length; j++) if (has(p, r.flagsAny[j])) { hit = r.flagsAny[j]; break; }
      if (!hit) return NO;
      reasons.push({ k: 'flag_' + hit }); score += 8;
    }

    // Must NOT have these flags
    if (r.notFlags) {
      for (var n = 0; n < r.notFlags.length; n++) if (has(p, r.notFlags[n])) return NO;
    }

    // Any one of several alternative clauses
    if (r.anyOf) {
      var ok = false;
      for (var a = 0; a < r.anyOf.length; a++) if (clauseOk(r.anyOf[a], p)) { ok = true; break; }
      if (!ok) return NO;
      score += 4;
    }

    // Income
    if (r.inc != null) {
      var band = BANDS[p.income];
      if (!band) {
        checks.push({ k: 'inc_unknown', p: { max: r.inc } });
      } else if (band[1] <= r.inc) {
        reasons.push({ k: 'inc_ok', p: { max: r.inc } }); score += 8;
      } else if (band[0] < r.inc) {
        checks.push({ k: 'inc_edge', p: { max: r.inc } }); score -= 4;
      } else {
        return NO;
      }
    }

    var status = checks.length ? 'possible' : 'strong';
    return { status: status, score: score + (status === 'strong' ? 100 : 40), reasons: reasons, checks: checks };
  }

  function matchAll(list, profile) {
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var m = matchScheme(list[i], profile);
      if (m.status !== 'no') out.push({ scheme: list[i], status: m.status, score: m.score, reasons: m.reasons, checks: m.checks });
    }
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  var api = { BANDS: BANDS, matchScheme: matchScheme, matchAll: matchAll };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SF_MATCHER = api;
})(typeof window !== 'undefined' ? window : globalThis);
