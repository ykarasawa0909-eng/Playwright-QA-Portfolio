import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('カスタム見積フォームの品質保証テスト', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto(`file://${path.resolve('test-site.html')}`);
  });

  test('【正常系】見積計算ロジック：スポーツタイプ＋カスタム5箇所の計算確認', async ({ page }) => {
    // 車両タイプを選択
    await page.selectOption('#car-type', 'sports'); // 120,000円
    // カスタム箇所を入力
    await page.fill('#custom-count', '5'); // + 50,000円
    
    // 合計が 170,000 になっているか確認
    await expect(page.locator('#total-price')).toHaveText('170,000');
  });

  test('【異常系】バリデーション：名前が短すぎる場合にエラーが出るか', async ({ page }) => {
    await page.fill('#username', '唐沢'); // 2文字
    await page.check('#terms-check'); // 利用規約に同意
    await page.click('#submit-btn');

    const error = page.locator('#name-error');
    await expect(error).toBeVisible();
    await expect(error).toHaveText(/3文字以上/);
  });

  test('【UI仕様】送信ボタンの非活性制御の確認', async ({ page }) => {
    const submitBtn = page.locator('#submit-btn');
    
    // 初期状態は非活性
    await expect(submitBtn).toBeDisabled();
    
    // チェックを入れると活性化
    await page.check('#terms-check');
    await expect(submitBtn).toBeEnabled();
  });
});