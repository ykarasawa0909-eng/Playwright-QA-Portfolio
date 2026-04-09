import { test, expect } from '@playwright/test';

test('Googleでプレイライトを検索し、検索結果のエビデンスを取得する', async ({ page }) => {
  // 1. Googleトップページへ移動
  // ネットワークが落ち着くまで待機することで、bot判定のリスクを下げます
  await page.goto('https://www.google.com', { waitUntil: 'networkidle' });

  // 2. 検索ボックスの特定
  const searchBox = page.locator('textarea[name="q"]');

  // 3. 【回避策】人間が入力しているように、1文字ごとに少し時間を空けて入力
  // 認知科学的に「不自然な速さ」を排除します
  await searchBox.pressSequentially('プレイライト', { delay: 150 });

  // 4. Enterキーで検索実行
  await searchBox.press('Enter');

  // 5. 検索結果画面が表示されるのを待つ
  // 画面上に「Playwright」に関連する要素が出るまで最大10秒待機
  await page.waitForSelector('#search');

  // 6. 【エビデンス取得】手動スクリーンショット（フルページ）
  // 既にconfigで自動設定していますが、特定のタイミングを確実に撮るために記述します
  await page.screenshot({ path: 'google-search-result.png', fullPage: true });

  // 7. アサーション（期待値確認）：タイトルに「プレイライト」が含まれていること
  await expect(page).toHaveTitle(/プレイライト/);
});