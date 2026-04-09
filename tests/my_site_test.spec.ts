import { test, expect } from '@playwright/test';
import path from 'path';

test('自作サイトのバリデーションと計算ロジックをテストする', async ({ page }) => {
  // ローカルファイルを開く（絶対パスを指定）
  const filePath = `file://${path.resolve('test-site.html')}`;
  await page.goto(filePath);

  // 1. 【異常系】名前を空にして送信するとエラーが出るか
  await page.click('#submit-btn');
  const error = page.locator('#name-error');
  await expect(error).toBeVisible();

  // 2. 【計算テスト】カスタム箇所を「3」にしたら15,000円になるか
  await page.fill('#custom-count', '3');
  const price = page.locator('#price');
  await expect(price).toHaveText('15000');

  // 3. 【正常系】名前を入力して送信し、完了メッセージを待つ
  await page.fill('#username', '唐沢');
  await page.click('#submit-btn');
  
  // 1秒の待機があるため、waitForを使って検知
  const success = page.locator('#success-message');
  await expect(success).toBeVisible({ timeout: 5000 });
});