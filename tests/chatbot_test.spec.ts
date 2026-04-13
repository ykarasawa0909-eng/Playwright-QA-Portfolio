import { test, expect } from '@playwright/test';

// ビデオ録画と実行速度の制御設定
test.use({ 
  video: 'on', // すべてのテストでビデオを記録します
  launchOptions: { 
    slowMo: 500 // 0.5秒のタクトを置き、ビデオで見やすくします
  } 
});

test.describe('AIチャットボット機能検証', () => {

  test.beforeEach(async ({ page }) => {
    // 実行ファイルの階層を起点にHTMLを特定
    await page.goto('file://' + __dirname + '/../chat-test-target.html');
  });

  // 1. 正常系：定義済みのFAQキーワード検証
  const faqData = [
    { key: '料金', input: '料金プランを教えて', expected: 'スタンダードプランは月額2,000円から' },
    { key: '導入', input: '導入期間は？', expected: '最短3営業日で環境をご用意可能' },
    { key: 'パスワード', input: 'パスワード再設定の方法', expected: '「再設定」リンクからパスワードの変更が可能' },
  ];

  for (const faq of faqData) {
    test(`正常系：FAQ応答検証（${faq.key}）`, async ({ page }) => {
      await page.click('#chat-trigger');
      
      await page.waitForTimeout(1000);
      await page.locator('#user-input').pressSequentially(faq.input, { delay: 100 });
      await page.click('#send-btn');

      // AIの応答完了（インジケーター消失）を動的待機
      await expect(page.locator('#typing')).not.toBeVisible({ timeout: 10000 });
      const lastBotMsg = page.locator('.message.bot').last();
      await expect(lastBotMsg).toContainText(faq.expected);
      await page.waitForTimeout(1000);
    });
  }

  // 2. 異常系：キーワードに合致しない場合のフォールバック検証
  test('異常系：想定外の質問に対する代替応答の検証', async ({ page }) => {
    await page.click('#chat-trigger');
    
    await page.waitForTimeout(1000);
    await page.fill('#user-input', '今日のおすすめのランチは？');
    await page.click('#send-btn');

    await expect(page.locator('#typing')).not.toBeVisible();

    const lastBotMsg = page.locator('.message.bot').last();
    await expect(lastBotMsg).toContainText('詳細については、担当者より改めてご連絡させていただきます');
    await page.waitForTimeout(1000);
  });

  // 3. UI動作：窓の開閉
  test('UI動作：チャットウィンドウの開閉機能', async ({ page }) => {
    const widget = page.locator('#chat-widget');
    await expect(widget).not.toBeVisible();
    
    await page.click('#chat-trigger');
    await expect(widget).toBeVisible();
    await page.waitForTimeout(1000);

    await page.click('#close-btn');
    await expect(widget).not.toBeVisible();
  });

});