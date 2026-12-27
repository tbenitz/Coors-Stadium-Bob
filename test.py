"""Offline browser tests. Set CHROME to an alternate Chromium binary if needed."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROME'),
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('window.noLoop=true; window.skipRender=true;')
    page.goto(Path('test.html').resolve().as_uri())
    report = page.evaluate('''()=>{
      const {change,go,step,pose,set,spots,canStep,flight,tickGame,swing}=parkTest
      const failures=[]
      const check=(pass,s)=>{if(!pass)failures.push(s)}
      for(const [s,x,y,z] of spots)check(canStep(x,y,z)===z,s)
      function follow(name,list){
        set(...list[0])
        for(let [X,Y,Z] of list.slice(1)){
          let [x,y]=pose()
          step(X-x,Y-y)
          let [a,b,h]=pose()
          if(Math.hypot(a-X,b-Y,h-Z)>.15){failures.push([name,[X,Y,Z],pose()]);break}
        }
      }
      follow('street to home and back',[[-84,-84,12],[0,0,0],[-84,-84,12]])
      follow('field to mound',[[0,0,0],[13,11,0]])
      follow('clubhouse loop',[[0,0,0],[3,-7,0],[3,-13,0],[14,-13,0],[14,-66,0],[-66,-66,0],[-66,14,0],[-13,14,0],[-13,3,0],[-7,3,0],[0,0,0]])
      follow('upper stairs',[[-16,-80,12],[6,-80,19.8],[44,-80,35.8],[44,-71,35.8]])
      follow('club stairs',[[-16,-80,12],[6,-80,19.8],[6,-68,19.8]])
      follow('rooftop',[[146,61,12],[146,36,21.6],[146,61,12]])
      follow('gate C',[[25,-89,12],[25,-81,12]])
      follow('gate B',[[140,-90,12],[140,-80,12]])
      follow('gate E',[[-83,110,12],[-72,110,12]])
      follow('gate A',[[160,49,12],[149,49,12]])
      check(flight(0).hr&&!flight(.15).fair&&!flight(-.10).hr,'flight scoring')
      const saved=Math.random
      Math.random=()=>.5
      change('game')
      const tick=t=>{for(let i=0;i<t;i++)tickGame(.01)}
      for(let i=1;i<=10;i++){
        tick(122);tick(91);swing()
        for(let k=0;k<650;k++){
          tickGame(.01)
          if(!document.querySelector('#round').hidden||document.querySelector('#pitch').textContent===(i+1)+'/10')break
        }
      }
      Math.random=saved
      check(document.querySelector('#total').textContent==='10 / 10 homers','ten pitches and results')
      document.querySelector('#again').click()
      check(document.querySelector('#runs').textContent==='0'&&document.querySelector('#pitch').textContent==='1/10','replay')
      return failures
    }''')
    browser.close()
    print('Failed checks:', report, errors)
    assert not report and not errors
