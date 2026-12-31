/* What to ask COROS and how to read its replies, as data: COROS renames its queries and rewords its replies without notice,
   and the App reads the newest copy of this file from the web (js/corosask.js), so a change here reaches phones with no
   new App. Raise n with every change (the higher n wins); schema only when js/corosask.js reads it differently.
   q, per kind: the ways to ask, tried in turn. tool and args ($from, $to, $id, $sport are filled in); cut: the reply
   ends there; drop: text taken out first; day: where a day's part starts (year, month, day); get: the numbers in it, by
   pattern (min, max; as: int, hm for hours and minutes, text); need: a day without this one is left out; many: several
   entries a day are all kept (else the first). mail: where "Tell the developer" writes to (empty: the user fills it in). No curly brackets in this comment: the web copy is cut at the first one. */
window.COROS_BUILT={"schema":1,"n":2,"mail":"","q":{
 "sleep":[{"tool":"querySleepOverview","args":{"startDate":"$from","endDate":"$to"},"day":"(20\\d{2})-(\\d{2})-(\\d{2})(?!\\s+\\d{1,2}:\\d{2})","need":"sleep","get":{"sleep":{"re":"sleep\\s*score:\\s*(-?\\d+)","min":1,"max":100},"sleepH":{"re":"daily\\s*sleep:\\s*(?:(\\d+)h\\s*)?(\\d+)\\s*min","as":"hm"}}}],
 "hrv":[{"tool":"querySleepHrv","args":{"startDate":"$from","endDate":"$to"},"cut":"HRV Time Series","drop":"HRV Assessment[^\\n]*","day":"\\b(20\\d{2})-?(\\d{2})-?(\\d{2})\\b","need":"hrv","get":{"hrv":{"re":"(?:hrv|rmssd)[^0-9\\n]{0,30}?(\\d{1,3}(?:\\.\\d+)?)","min":5,"max":300,"as":"int"}}}],
 "rhr":[{"tool":"queryDailyHealthData","args":{"metrics":"heartRate","startDate":"$from","endDate":"$to"},"day":"---\\s*(\\d{4})(\\d{2})(\\d{2})\\s*---","need":"rhr","get":{"rhr":{"re":"Test RHR:\\s*(\\d{2,3})\\b","min":25,"max":150}}}],
 "daily":[{"tool":"queryDailyHealthData","args":{"days":60},"day":"---\\s*(\\d{4})(\\d{2})(\\d{2})\\s*---","need":"active","get":{"active":{"re":"Calories:\\s*([\\d,]+)\\s*kcal"},"steps":{"re":"Steps:\\s*([\\d,]+)"}}}],
 "sport":[{"tool":"querySportRecords","args":{"startDate":"$from","endDate":"$to","limit":500},"day":"(?:^|\\n)\\s*\\d+\\.\\s[^\\n—]*—\\s*(\\d{4})-(\\d{2})-(\\d{2})","many":1,"need":"kcal","get":{"kcal":{"re":"Calories:\\s*([\\d,]+)\\s*kcal"},"sport":{"re":"SportType:\\s*(\\d+)"},"id":{"re":"LabelId:\\s*(\\d+)","as":"text"}}}],
 "power":[{"tool":"queryActivitySummary","args":{"labelId":"$id","sportType":"$sport"},"get":{"watts":{"re":"Average Power:\\s*(\\d+(?:\\.\\d+)?)\\s*W"}}}],
 "user":[{"tool":"queryUserInfo","args":{},"get":{"height":{"re":"Height:\\s*([\\d.]+)\\s*cm"},"weight":{"re":"Weight:\\s*([\\d.]+)\\s*kg"},"birthday":{"re":"Birthday:\\s*(\\d{4}-\\d{2}-\\d{2})","as":"text"},"gender":{"re":"Gender:\\s*(male|female)","as":"text"}}}]
}};
