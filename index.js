const http=require('http'),fs=require('fs');
const base=JSON.parse(fs.readFileSync(__dirname+'/baseline.json','utf8'));
let seen=new Set([...base.clmow.map(x=>'c'+x),...base.himiao.map(x=>'h'+x)]);
let last='not scanned yet';
async function push(title,body){
  const t=process.env.NTFY_TOKEN,topic=process.env.NTFY_TOPIC;
  if(!t||!topic) return;
  await fetch('https://202-93-5-125.sslip.io:8446/'+topic,{method:'POST',
    headers:{Authorization:'Bearer '+t,Title:Buffer.from(title).toString('latin1'),Priority:'high'},body}).catch(()=>{});
}
async function scan(){
  const news=[];
  try{
    const c=await (await fetch('https://clmow.github.io/category/cloud/')).text();
    for(const m of c.matchAll(/href="(\/d\/[^"]+\/)"/g)){
      const k='c'+m[1]; if(!seen.has(k)){seen.add(k);news.push('CLMOW https://clmow.github.io'+m[1]);}
    }
    const h=await (await fetch('https://himiao.cc/freebies/t/vps-deals/')).text();
    for(const m of h.matchAll(/href="(\/en\/freebies\/d\/\d+\/)"/g)){
      const k='h'+m[1]; if(!seen.has(k)){seen.add(k);news.push('HIMIAO https://himiao.cc'+m[1]);}
    }
    last=new Date().toISOString()+' new='+news.length;
    if(news.length) await push('羊毛新增',news.join('\n'));
  }catch(e){last='error '+e.message;}
  return last;
}
setInterval(scan,6*3600*1000);
setTimeout(scan,10000);
const port=process.env.PORT||3000;
http.createServer(async(req,res)=>{
  if(req.url==='/scan'){res.end(await scan());return;}
  res.writeHead(200,{'Content-Type':'text/plain'});res.end('ok freebies-watch '+last);
}).listen(port,'0.0.0.0');
