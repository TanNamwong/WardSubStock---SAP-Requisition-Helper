/* RAASU · ตัวกลางส่งข้อความเข้า LINE (Google Apps Script)
   วิธีตั้งค่าดูในแอป: จัดการ > ส่งเข้าไลน์ > วิธีตั้งค่า */
const TOKEN = 'วาง Channel access token (long-lived) ที่นี่';
const TO    = '';              // userId (ขึ้นต้น U) หรือ groupId (ขึ้นต้น C) ของผู้รับ — เว้นว่างไว้ก่อนในรอบแรก
const KEY   = 'ตั้งรหัสลับของคุณ'; // ต้องตรงกับที่ใส่ในแอป

function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function line(path,payload){
  const r=UrlFetchApp.fetch('https://api.line.me/v2/bot/message/'+path,{method:'post',contentType:'application/json',headers:{Authorization:'Bearer '+TOKEN},payload:JSON.stringify(payload),muteHttpExceptions:true});
  return r.getResponseCode()===200?{ok:true}:{ok:false,err:'LINE '+r.getResponseCode()+' '+r.getContentText().slice(0,150)};
}
function doPost(e){
  var b;try{b=JSON.parse(e.postData.contents)}catch(x){return out({ok:false,err:'bad request'})}
  if(b.events){ /* เรียกจาก LINE webhook: ตอบ userId/groupId กลับไปให้ เอาไปใส่ TO */
    b.events.forEach(function(v){if(v.replyToken&&v.source){var s=v.source;
      line('reply',{replyToken:v.replyToken,messages:[{type:'text',text:'userId: '+(s.userId||'-')+(s.groupId?'\ngroupId: '+s.groupId:'')}]})}});
    return out({ok:true});
  }
  if(b.key!==KEY)return out({ok:false,err:'key'});
  if(!TO)return out({ok:false,err:'ยังไม่ได้ใส่ TO ในสคริปต์'});
  return out(line('push',{to:TO,messages:[{type:'text',text:String(b.text||'').slice(0,4900)}]}));
}
function doGet(){return out({ok:true,msg:'RAASU LINE relay พร้อมใช้งาน'})}
