import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{await page.goto('/');});
for(const width of [320,360,390,768,820,1440])test('layout '+width,async({page})=>{await page.setViewportSize({width,height:900});for(const theme of ['dark','light']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);for(const id of ['inicio','servicos','barbeiros','agendar']){await page.locator('#'+id).scrollIntoViewIfNeeded();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}}});
test('theme toggles and persists',async({page})=>{await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('body')).toHaveCSS('background-color','rgb(13, 22, 40)');await page.locator('#theme-toggle').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(page.locator('body')).toHaveCSS('background-color','rgb(244, 237, 225)');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','light');});
test('mobile menu',async({page})=>{await page.setViewportSize({width:390,height:844});const b=page.locator('#menu-toggle');await b.click();await expect(b).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(b).toHaveAttribute('aria-expanded','false');await b.click();await page.locator('#navigation a[href="#barbeiros"]').click();await expect(page).toHaveURL(/#barbeiros$/);});
test('service dialog preselects service',async({page})=>{await page.locator('.service-open').nth(2).click();await expect(page.getByRole('dialog')).toBeVisible();await expect(page.locator('#dialog-title')).toHaveText('Combo Corte & Navalha');await expect(page.locator('#service')).toHaveValue('Combo Corte & Navalha');await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();});
test('demo booking sends nothing',async({page})=>{let out=[];page.on('request',r=>{if(/wa.me/.test(r.url()))out.push(r.url())});await page.selectOption('#service','Degradê');await page.selectOption('#barber','Diego Martins');await page.locator('#booking-form button').click();await expect(page.locator('#dialog-description')).toContainText('Degradê');await expect(page.locator('#dialog-description')).toContainText('Diego Martins');expect(out).toEqual([]);});
test('no runtime errors + screenshots',async({page},ti)=>{let errors=[];page.on('pageerror',e=>errors.push(e.message));await page.reload();await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:ti.outputPath('dark.png'),fullPage:true});await page.locator('#theme-toggle').click();await page.screenshot({path:ti.outputPath('light.png'),fullPage:true});expect(errors).toEqual([]);});

test('ticket follows the choice, using the prices of the menu',async({page})=>{
  const slot=name=>page.locator(`#ticket [data-slot=${name}]`);
  await expect(slot('price')).toHaveText('R$ 60');
  await page.selectOption('#service','Degradê');
  await page.selectOption('#barber','Diego Martins');
  await expect(slot('service')).toHaveText('Degradê');
  await expect(slot('barber')).toHaveText('Diego Martins');
  await expect(slot('time')).toHaveText('50 min');
  await expect(slot('price')).toHaveText('R$ 70');
});
test('every service on the menu can be booked and has a price on the ticket',async({page})=>{
  const names=await page.locator('.service h3').allTextContents();
  expect(await page.locator('#service option').allTextContents()).toEqual(names);
  for(const [i,name] of names.entries()){
    await page.selectOption('#service',name);
    await expect(page.locator('#ticket [data-slot=price]')).toHaveText(await page.locator('.service .price').nth(i).textContent());
  }
});
test('barber link fills in the booking',async({page})=>{
  await page.getByRole('link',{name:'Reservar com Lucas'}).click();
  await expect(page).toHaveURL(/#agendar$/);
  await expect(page.locator('#barber')).toHaveValue('Lucas Costa');
  await expect(page.locator('#ticket [data-slot=barber]')).toHaveText('Lucas Costa');
});
test('stamp marks the simulated booking and leaves when the choice changes',async({page})=>{
  await expect(page.locator('#stamp')).toBeHidden();
  await page.locator('#booking-form button').click();
  await expect(page.locator('#dialog-title')).toHaveText('Reserva simulada');
  await expect(page.locator('#dialog-action')).toBeHidden();
  await page.keyboard.press('Escape');
  await expect(page.locator('#stamp')).toBeVisible();
  await page.selectOption('#service','Pigmentação');
  await expect(page.locator('#stamp')).toBeHidden();
});

test('the strip is balanced when motion is reduced',async({page})=>{
  await page.setViewportSize({width:1440,height:900});
  const [left,right]=await page.evaluate(()=>{const words=[...document.querySelectorAll('.marquee-track span')].map(word=>word.getBoundingClientRect());return [words[0].left,innerWidth-words.at(-1).right];});
  expect(left).toBeGreaterThan(0);expect(Math.abs(left-right)).toBeLessThan(80);
});

test.describe('with motion on',()=>{
  test.use({reducedMotion:'no-preference',contextOptions:{reducedMotion:'no-preference'}});
  test('every animation ends with the content in place',async({page})=>{
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/js/);
    await expect(page.locator('.half-cut')).toHaveCount(2);
    await expect(page.locator('.half-cut,.blade-line')).toHaveCount(0);
    expect((await page.locator('#headline').innerText()).replace(/\s+/g,' ')).toBe('Tradição no fio da navalha.');
    for(const el of await page.locator('[data-reveal]').all()){await el.scrollIntoViewIfNeeded();await expect(el).toHaveClass(/seen/);}
    await expect(page.locator('.leader').last()).toHaveCSS('clip-path','none');
    await expect(page.locator('#ticket')).toHaveCSS('transform','none');
    await page.locator('#experiencia').scrollIntoViewIfNeeded();
    const full=await page.evaluate(()=>{const quote=document.querySelector('.quote');return new Promise(done=>{const read=()=>quote.getAnimations().length?requestAnimationFrame(read):done(getComputedStyle(quote).clipPath);read();});});
    expect(full).toMatch(/^polygon\(0px [\d.]+px, 100% 0px, 100% calc\(100% - [\d.]+px\), 0px 100%\)$/);
    expect(errors).toEqual([]);
  });
  test('marquee never shows a gap on a wide screen',async({page})=>{
    await page.setViewportSize({width:2560,height:900});await page.reload();
    await expect(page.locator('.marquee-track')).toHaveClass(/rolling/);
    expect(await page.evaluate(()=>document.querySelector('.marquee-track').scrollWidth/2>=innerWidth)).toBe(true);
  });
});
test.describe('without JavaScript',()=>{
  test.use({javaScriptEnabled:false});
  test('nothing is hidden',async({page})=>{
    await expect(page.locator('#ticket')).toHaveCSS('transform','none');
    await expect(page.locator('.leader').first()).toHaveCSS('clip-path','none');
    await expect(page.locator('.quote p')).toBeVisible();
  });
});
