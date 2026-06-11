import { Notifier } from './types';
import { EmailNotifier } from './email';
import { MockNotifier } from './mock';

// Future: import { QQNotifier } from './qq';

const notifiers: Notifier[] = [
  new MockNotifier(),
  new EmailNotifier(),
  // Future: new QQNotifier(),
];

export function getNotifiers(): Notifier[] {
  return notifiers;
}

export function getNotifierByChannel(channel: string): Notifier | undefined {
  return notifiers.find(n => n.channel === channel);
}
