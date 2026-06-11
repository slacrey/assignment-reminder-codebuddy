import { Notifier, NotificationMessage } from './types';

export class MockNotifier implements Notifier {
  channel = 'mock';

  async send(message: NotificationMessage): Promise<boolean> {
    console.log(`[Mock] ========================================`);
    console.log(`[Mock] 模拟提醒发送`);
    console.log(`[Mock] 收件人: ${message.to}`);
    console.log(`[Mock] 主题: ${message.subject}`);
    console.log(`[Mock] 内容:\n${message.body}`);
    console.log(`[Mock] ========================================`);
    return true;
  }
}
