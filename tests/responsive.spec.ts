import {test,expect} from '@playwright/test';
for(const width of [360,390,768,1024,1440,1920]){
test('responsive '+width,async({page})=>{
await page.setViewportSize({width,height:900});await page.goto('/');
await expect(page.getByRole('heading',{level:1})).toBeVisible();
expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
if(width<768){const menu=page.getByRole('button',{name:'منوی سایت'});await expect(menu).toBeVisible();await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');}
await page.getByRole('button',{name:'محصولات',exact:true}).click();
if(width<768) await expect(page.getByRole('button',{name:'منوی سایت'})).toHaveAttribute('aria-expanded','false');
await page.getByRole('button',{name:/کلید لمسی مشکی/}).click();
await page.getByRole('button',{name:'افزودن به سبد خرید'}).click();
await expect(page.getByRole('heading',{name:'سبد خرید'})).toBeVisible();
expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width+1);
await page.getByRole('button',{name:'ادامه خرید'}).click();
await page.getByRole('textbox',{name:'شماره موبایل'}).fill('09123456789');
await page.getByRole('button',{name:'دریافت کد'}).click();
await page.getByRole('textbox',{name:'کد تایید'}).fill('123456');
await page.getByRole('button',{name:'تأیید و ورود'}).click();
await page.getByRole('textbox',{name:'نشانی ارسال'}).fill('نشانی آزمایشی');
await page.getByRole('button',{name:'شبیه‌سازی پرداخت'}).click();
await expect(page.getByRole('heading',{name:'پایان مسیر نمایشی خرید'})).toBeVisible();
});}
