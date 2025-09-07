// Usage:
// node tools/csv-to-instrument.mjs input.csv output.json --title "BDI-II" --slug bdi --scale "0:Not at all,1:Mild,2:Moderate,3:Severe" --reverseMax 3 --method sum
import fs from "fs";
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { input: args[0], output: args[1] };
  for (let i=2;i<args.length;i+=2){ const k=args[i], v=args[i+1]; if(!k||v===undefined)continue;
    if(k==="--title")opts.title=v; if(k==="--slug")opts.slug=v; if(k==="--scale")opts.scale=v;
    if(k==="--reverseMax")opts.reverseMax=Number(v); if(k==="--method")opts.method=v; }
  return opts;
}
function parseScale(s){ return s.split(",").map(p=>{const [val,label]=p.split(":"); return {value:Number(val.trim()),label:(label??"").trim()};}); }
function parseBool(s){ if(!s)return false; const t=String(s).trim().toLowerCase(); return t==="true"||t==="1"||t==="yes"; }
function main(){
  const o=parseArgs(); if(!o.input||!o.output||!o.title||!o.slug||!o.scale){ console.error("Missing required args"); process.exit(1); }
  const csv=fs.readFileSync(o.input,"utf8"); const lines=csv.split(/\r?\n/).filter(Boolean); const header=lines.shift(); const cols=header.split(",");
  const idx=n=>cols.indexOf(n); const idI=idx("id"), textI=idx("text"), revI=idx("reverse"), wtI=idx("weight"), domI=idx("domain");
  if(idI<0||textI<0){ throw new Error("CSV must include id,text columns"); }
  const items=lines.map(line=>{ const parts=line.split(","); return { id:parts[idI].trim(), text:parts[textI].trim(), reverse:revI>=0?parseBool(parts[revI]):false, weight:wtI>=0&&parts[wtI]?Number(parts[wtI]):1, domain:domI>=0?(parts[domI]||"").trim():undefined }; });
  const scale=parseScale(o.scale);
  const out={ slug:o.slug, title:o.title, scale, items, scoring:{ reverseMax:Number.isFinite(o.reverseMax)?o.reverseMax:Math.max(...scale.map(s=>s.value)), method:o.method||"sum" } };
  fs.writeFileSync(o.output, JSON.stringify(out,null,2)); console.log("Wrote", o.output);
}
main();
