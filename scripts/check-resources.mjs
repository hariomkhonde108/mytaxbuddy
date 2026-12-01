import { readFile } from 'node:fs/promises';
const data = JSON.parse(await readFile(new URL('../src/data/resources.json',import.meta.url),'utf8'));
for (let i = 0; i < data.length; i += 8) {
  await Promise.all(data.slice(i,i+8).map(async item => {
    try {
      const response = await fetch(item.url,{redirect:'follow',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'MyTaxBuddy link checker'}});
      console.log(response.ok ? 'OK' : '::warning::', response.status, item.name, response.url);
      await response.body?.cancel();
    } catch (error) { console.warn('::warning::',item.name,item.url,error.cause?.code ?? error.name); }
  }));
}
