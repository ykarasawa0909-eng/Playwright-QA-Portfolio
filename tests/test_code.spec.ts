import { test, expect, devices } from '@playwright/test';
import path from 'path';

/**
 * 【テストスイート概要】
 * 実行環境：Chromium (Google Chrome相当) 限定
 * ■ 処理構成:
 * 1. 1操作あたりの待機 (slowMo): 1000ms（ビデオ・デモ用最適化）
 * 2. ビデオ録画: すべての実行を記録
 * 3. パス解決: 実行環境に依存しない相対パス参照 (__dirname) を採用
 */

test.use({ 
  ...devices['Desktop Chrome'],
  video: 'on', // ビデオ録画を有効化
  launchOptions: { 
    slowMo: 1000 // すべての操作（入力、選択、クリック）の後に1秒休止
  } 
});

test.describe('多段階見積フォーム：シナリオベース検証', () => {

  test.beforeEach(async ({ page }) => {
    // 実行ファイルの場所を起点に、一つ上の階層にあるHTMLを特定
    await page.goto(`file://${path.resolve(__dirname, '../test-site.html')}`);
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
        // 1秒のタクトがあるため、入力の様子がビデオで明確に記録されます
        await page.fill('#username', '唐沢 勇');
        await page.selectOption('#car-type', car.id);
        await page.fill('#custom-count', count.toString());
        await page.click('#to-confirm');

        // --- Step 2: 内容確認 ---
        await expect(page).toHaveURL(/.*#confirm/);
        const expectedPrice = (car.basePrice + (count * 10000)).toLocaleString();
        await expect(page.locator('#confirm-price')).toHaveText(expectedPrice);

        await page.check('#terms-check');
        await expect(page.locator('#to-thanks')).toBeEnabled();
        await page.click('#to-thanks');

        // --- Step 3: 完了 ---
        await expect(page).toHaveURL(/.*#thanks/);
        
        await page.click('#back-to-top');

        // --- リセット確認 ---
        await expect(page).toHaveURL(/.*#input/);
        await expect(page.locator('#username')).toHaveValue('');
        await expect(page.locator('#custom-count')).toHaveValue('0');
      });
    }
  }

  // --- 正常系：確認画面から修正ボタンで戻る ---
  test('正常系：確認画面から修正ボタンで戻る', async ({ page }) => {
    await page.fill('#username', '唐沢 勇');
    await page.click('#to-confirm');
    
    await page.click('#back-to-input');
    
    await expect(page).toHaveURL(/.*#input/);
    await expect(page.locator('#username')).toHaveValue('唐沢 勇');
  });

  // --- 異常系：バリデーション ---
  test('異常系：お名前無記入でエラー確認', async ({ page }) => {
    await page.fill('#username', '');
    await page.click('#to-confirm');
    
    await expect(page.locator('#name-error')).toBeVisible();
    await expect(page).not.toHaveURL(/.*#confirm/);
  });
});