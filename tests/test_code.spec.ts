import { test, expect, devices } from '@playwright/test';
import path from 'path';

/**
 * 【テストスイート概要】
 * 実行環境：Chromium (Google Chrome相当) 限定
 * * ■ 正常系シナリオ:
 * 1. Step 1 入力 (名前: 唐沢 勇 / 車種3種 / カスタム0,1)
 * 2. Step 2 確認 (修正ボタン遷移、または同意して送信)
 * 3. Step 3 完了 (トップへ戻るボタンによるリセット確認)
 * * ■ 異常系シナリオ:
 * 1. お名前無記入でのバリデーション確認
 * ■ 処理時間の構成
 * 1. 1操作あたりの待機 (slowMo): 100ms
 * 2. 正常系1ケースあたりの推定時間: 約2.5秒 〜 3.5秒
 * (入力 ➔ 確認 ➔ 送信 ➔ 完了 ➔ リセット のフルフロー)
 * 3. 異常系1ケースあたりの推定時間: 約0.8秒 〜 1.2秒
 * 4. 全体実行時間 (計8ケース): 約25秒 〜 35秒
 */

test.use({ 
  ...devices['Desktop Chrome'],
  launchOptions: { 
    slowMo: 100 // 1操作ごとに0.1秒待機
  } 
});

test.describe('多段階見積フォーム：シナリオベース検証', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(`file://${path.resolve('test-site.html')}`);
  });

  // --- 正常系：車種(3) × カスタム(2) = 計6パターン ---
  const carTypes = [
    { label: '軽自動車', id: 'light', basePrice: 50000 },
    { label: '普通車', id: 'standard', basePrice: 80000 },
    { label: 'スポーツ/ワークス', id: 'sports', basePrice: 120000 }
  ];

  const customCounts = [0, 1];

  for (const car of carTypes) {
    for (const count of customCounts) {
      test(`正常系：${car.label} | カスタム${count}箇所 | 完了・リセットまで`, async ({ page }) => {
        // --- Step 1: 入力 ---
        await page.fill('#username', '唐沢 勇');
        await page.selectOption('#car-type', car.id);
        await page.fill('#custom-count', count.toString());
        await page.click('#to-confirm');

        // --- Step 2: 内容確認 ---
        await expect(page).toHaveURL(/.*#confirm/);
        const expectedPrice = (car.basePrice + (count * 10000)).toLocaleString();
        await expect(page.locator('#confirm-price')).toHaveText(expectedPrice);

        // 送信ボタンの活性化
        await page.check('#terms-check');
        await expect(page.locator('#to-thanks')).toBeEnabled();
        await page.click('#to-thanks');

        // --- Step 3: 完了 ---
        await expect(page).toHaveURL(/.*#thanks/);
        
        // トップへ戻るボタン押下
        await page.click('#back-to-top');

        // --- リセット確認 ---
        await expect(page).toHaveURL(/.*#input/);
        await expect(page.locator('#username')).toHaveValue('');
        await expect(page.locator('#custom-count')).toHaveValue('0');
      });
    }
  }

  // --- 正常系：Step 2 での「修正する」ボタン挙動 ---
  test('正常系：確認画面から修正ボタンで戻る', async ({ page }) => {
    await page.fill('#username', '唐沢 勇');
    await page.click('#to-confirm');
    
    // 修正するボタンを押下
    await page.click('#back-to-input');
    
    // Step 1に戻り、値が保持されていることを確認
    await expect(page).toHaveURL(/.*#input/);
    await expect(page.locator('#username')).toHaveValue('唐沢 勇');
  });

  // --- 異常系：バリデーション ---
  test('異常系：お名前無記入でエラー確認', async ({ page }) => {
    await page.fill('#username', '');
    await page.click('#to-confirm');
    
    // エラーメッセージの表示と、画面遷移しないことを確認
    await expect(page.locator('#name-error')).toBeVisible();
    await expect(page).not.toHaveURL(/.*#confirm/);
  });
});