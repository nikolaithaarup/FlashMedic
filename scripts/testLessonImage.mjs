import assert from "node:assert/strict";
import {waitForLessonImage} from "./testTheoryCompleteVisualsBrowser.mjs";
import {chromium,webkit} from "playwright";
for(const engine of [chromium,webkit]){
 const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_EXECUTABLE_PATH:undefined});
 try{
  const page=await browser.newPage();
  const valid="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="9"/>');
  await page.setContent('<div data-testid="theory-art-test"></div>');
  await page.evaluate(url=>{setTimeout(()=>{const img=new Image();img.src=url;document.querySelector("div").append(img);},60);},valid);
  await waitForLessonImage(page,"test");
  await page.setContent(`<img data-testid="theory-art-test" src="${valid}">`);
  await waitForLessonImage(page,"test");
  await page.setContent('<img data-testid="theory-art-test" src="data:image/png;base64,YnJva2Vu">');
  await assert.rejects(waitForLessonImage(page,"test",2000),/Cannot decode/);
  await assert.rejects(waitForLessonImage(page,"missing",200),/Timeout/i);
  console.log(engine.name(),"delayed, direct, corrupt and missing lesson images passed");
 }finally{await browser.close();}
}
