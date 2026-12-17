import { GEO_1 } from "./bd-geo-1.js";
import { GEO_2 } from "./bd-geo-2.js";

export const BD_GEO = { ...GEO_1, ...GEO_2 };

export function initGeoCascade(divId, distId, thanaId, allLabel = 'নির্বাচন করুন') {
  const divEl = document.getElementById(divId), distEl = document.getElementById(distId), thanaEl = document.getElementById(thanaId);
  if (!divEl || !distEl || !thanaEl) return;
  const fill = (el, items, defText) => { el.innerHTML = `<option value="">${defText}</option>` + items.map(x => `<option value="${x}">${x}</option>`).join(''); };
  fill(divEl, Object.keys(BD_GEO), allLabel === 'সব' ? 'সকল বিভাগ' : 'বিভাগ নির্বাচন করুন');
  fill(distEl, [], allLabel === 'সব' ? 'সকল জেলা' : 'জেলা নির্বাচন করুন');
  fill(thanaEl, [], allLabel === 'সব' ? 'সকল থানা' : 'থানা নির্বাচন করুন');
  divEl.onchange = () => {
    const dists = BD_GEO[divEl.value] ? Object.keys(BD_GEO[divEl.value]) : [];
    fill(distEl, dists, allLabel === 'সব' ? 'সকল জেলা' : 'জেলা নির্বাচন করুন');
    fill(thanaEl, [], allLabel === 'সব' ? 'সকল থানা' : 'থানা নির্বাচন করুন');
  };
  distEl.onchange = () => {
    const thanas = (BD_GEO[divEl.value] && BD_GEO[divEl.value][distEl.value]) ? BD_GEO[divEl.value][distEl.value] : [];
    fill(thanaEl, thanas, allLabel === 'সব' ? 'সকল থানা' : 'থানা নির্বাচন করুন');
  };
}
